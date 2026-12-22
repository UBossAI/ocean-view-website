<script lang="ts">
  import { tick } from 'svelte';
  import { budgets, projectTypes, timelines } from './options';
  import {
    FIELD_ORDER,
    buildPayload,
    emptyValues,
    LIMITS,
    caretAfterDigits,
    formatPhone,
    isSpam,
    validateQuote,
    type QuoteErrors,
    type QuoteField,
  } from './validate';
  import { submitQuote } from './submit';
  import { formatZip } from './zip';
  import { reportError, trackEvent } from '../../lib/monitoring';

  interface Props {
    endpoint?: string;
    phoneDisplay: string;
    smsHref: string;
  }
  let { endpoint = '', phoneDisplay, smsHref }: Props = $props();

  let values = $state(emptyValues());
  let errors = $state<QuoteErrors>({});
  let status = $state<'idle' | 'sending' | 'success' | 'error'>('idle');
  let started = false;
  let form: HTMLFormElement;
  let successHeading = $state<HTMLElement>();

  const stubMode = $derived(!endpoint);
  const resolvedTown = $derived(formatZip(values.town));

  function onStart() {
    if (started) return;
    started = true;
    trackEvent('form_start');
  }

  async function onProjectType() {
    // Reveal the details, then bring them into view.
    await tick();
    form.querySelector('#details')?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }

  async function onSubmit(event: SubmitEvent) {
    event.preventDefault();
    errors = validateQuote(values);
    const firstBad = FIELD_ORDER.find((f) => errors[f]);
    if (firstBad) {
      await tick();
      focusField(firstBad);
      return;
    }
    // Honeypot filled: pretend it worked, send nothing.
    if (isSpam(values)) {
      status = 'success';
      return;
    }
    status = 'sending';
    try {
      await submitQuote(buildPayload(values), { endpoint });
      status = 'success';
      trackEvent('form_submit_success');
      await tick();
      successHeading?.focus();
    } catch (error) {
      status = 'error';
      reportError(error, { where: 'quote_form' });
      trackEvent('form_submit_error');
    }
  }

  function onPhoneInput(e: Event) {
    const el = e.currentTarget as HTMLInputElement;
    // Count digits left of the caret, reformat, then restore the caret after the same digit.
    const caret = el.selectionStart ?? el.value.length;
    const digitsBefore = el.value.slice(0, caret).replace(/\D/g, '').length;
    const raw = el.value.slice(0, caret);
    const hadCountryCode = raw.replace(/\D/g, '').startsWith('1');
    const formatted = formatPhone(el.value);
    values.phone = formatted;
    el.value = formatted;
    const n = Math.min(
      hadCountryCode ? digitsBefore - 1 : digitsBefore,
      formatted.replace(/\D/g, '').length,
    );
    const pos = caretAfterDigits(formatted, n);
    el.setSelectionRange(pos, pos);
  }

  function onPhonePaste(e: ClipboardEvent) {
    // maxlength would clip "+1 (781) 456-5599", so format the pasted text ourselves.
    e.preventDefault();
    const el = e.currentTarget as HTMLInputElement;
    const text = e.clipboardData?.getData('text') ?? '';
    const formatted = formatPhone(text);
    values.phone = formatted;
    el.value = formatted;
    el.setSelectionRange(formatted.length, formatted.length);
  }

  function focusField(field: QuoteField) {
    const target =
      field === 'projectType'
        ? form.querySelector<HTMLElement>('input[name="projectType"]')
        : form.querySelector<HTMLElement>(`[name="${field}"]`);
    target?.focus();
  }

  const input =
    'mt-1 block min-h-12 w-full rounded-[3px] border border-bluestone bg-white px-3 text-base text-ink';
  const chip =
    'flex min-h-12 cursor-pointer items-center rounded-[3px] border border-bluestone bg-white px-4 py-2 text-base text-slate has-[:checked]:border-slate has-[:checked]:bg-slate has-[:checked]:text-limestone has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-bluestone';
  const errorText = 'mt-1 text-sm font-medium text-red-800';
</script>

{#if status === 'success'}
  <div class="border border-mortar bg-white p-6" data-testid="quote-success">
    <h3 bind:this={successHeading} tabindex="-1" class="text-2xl outline-none">
      Thanks. We got your request.
    </h3>
    <p class="mt-3 text-bluestone">We'll get back to you with a ballpark within 24 hours.</p>
    <p class="mt-3 font-medium text-slate">
      Have yard photos? <a href={smsHref} class="underline underline-offset-4">
        Text 2–3 pics to {phoneDisplay}.
      </a>
    </p>
    {#if stubMode}
      <p class="mt-4 text-sm text-bluestone">Preview: form not connected</p>
    {/if}
  </div>
{:else}
  <form
    bind:this={form}
    method="post"
    data-clarity-mask="true"
    action={endpoint || '#quote'}
    novalidate
    onsubmit={onSubmit}
    onfocusin={onStart}
    class="quote-form border border-mortar bg-white p-5 md:p-8"
    aria-describedby="quote-status"
  >
    <fieldset>
      <legend class="font-display text-xl text-slate">1. What are you planning?</legend>
      <p class="mt-1 text-sm text-bluestone">Tap one to start.</p>
      <div
        class="mt-3 grid gap-2 sm:grid-cols-2"
        role="radiogroup"
        aria-describedby={errors.projectType ? 'err-projectType' : undefined}
      >
        {#each projectTypes as type (type)}
          <label class={chip}>
            <input
              type="radio"
              name="projectType"
              value={type}
              bind:group={values.projectType}
              onchange={onProjectType}
              aria-invalid={errors.projectType ? 'true' : undefined}
              class="sr-only"
            />
            {type}
          </label>
        {/each}
      </div>
      {#if errors.projectType}
        <p id="err-projectType" class={errorText}>{errors.projectType}</p>
      {/if}
    </fieldset>

    <!-- Shown as soon as a project type is chosen (pure CSS, so it also works without JS). -->
    <div id="details" class="details mt-8 scroll-mt-4 space-y-5">
      <h3 class="font-display text-xl text-slate">2. How can we reach you?</h3>

      <div>
        <label for="q-name" class="font-medium text-slate">Name</label>
        <input
          id="q-name"
          name="name"
          type="text"
          autocomplete="name"
          maxlength={LIMITS.name}
          required
          bind:value={values.name}
          aria-invalid={errors.name ? 'true' : undefined}
          aria-describedby={errors.name ? 'err-name' : undefined}
          class={input}
        />
        {#if errors.name}<p id="err-name" class={errorText}>{errors.name}</p>{/if}
      </div>

      <div>
        <label for="q-phone" class="font-medium text-slate">Phone</label>
        <input
          id="q-phone"
          name="phone"
          type="tel"
          inputmode="tel"
          autocomplete="tel"
          maxlength={LIMITS.phone}
          required
          value={values.phone}
          oninput={onPhoneInput}
          onpaste={onPhonePaste}
          onblur={() => (values.phone = formatPhone(values.phone))}
          aria-invalid={errors.phone ? 'true' : undefined}
          aria-describedby={errors.phone ? 'err-phone' : undefined}
          class={input}
        />
        {#if errors.phone}<p id="err-phone" class={errorText}>{errors.phone}</p>{/if}
      </div>

      <div>
        <label for="q-town" class="font-medium text-slate">Town or ZIP code</label>
        <input
          id="q-town"
          name="town"
          type="text"
          placeholder="e.g. Stoneham or 02180"
          autocomplete="address-level2"
          maxlength={LIMITS.town}
          required
          bind:value={values.town}
          aria-invalid={errors.town ? 'true' : undefined}
          aria-describedby={errors.town ? 'q-town-hint err-town' : 'q-town-hint'}
          class={input}
        />
        <p id="q-town-hint" aria-live="polite" class="mt-1 min-h-5 text-sm text-granite-deep">
          {resolvedTown ?? ''}
        </p>
        {#if errors.town}<p id="err-town" class={errorText}>{errors.town}</p>{/if}
      </div>

      <h3 class="pt-2 font-display text-xl text-slate">3. A few optional details</h3>

      <fieldset>
        <legend class="font-medium text-slate">Budget / quality preference (optional)</legend>
        <div class="mt-2 flex flex-wrap gap-2">
          {#each budgets as budget (budget)}
            <label class={chip}>
              <input
                type="radio"
                name="budget"
                value={budget}
                bind:group={values.budget}
                class="sr-only"
              />
              {budget}
            </label>
          {/each}
        </div>
      </fieldset>

      <div>
        <label for="q-size" class="font-medium text-slate">Approximate size (optional)</label>
        <p id="q-size-hint" class="text-sm text-bluestone">
          Rough size if known — e.g. ~20×15 patio, sloped yard
        </p>
        <input
          id="q-size"
          name="size"
          type="text"
          maxlength={LIMITS.size}
          aria-invalid={errors.size ? 'true' : undefined}
          aria-describedby={errors.size ? 'q-size-hint err-size' : 'q-size-hint'}
          bind:value={values.size}
          class={input}
        />
        {#if errors.size}<p id="err-size" class={errorText}>{errors.size}</p>{/if}
      </div>

      <div>
        <label for="q-email" class="font-medium text-slate">Email (optional)</label>
        <input
          id="q-email"
          name="email"
          type="email"
          inputmode="email"
          autocomplete="email"
          maxlength={LIMITS.email}
          bind:value={values.email}
          aria-invalid={errors.email ? 'true' : undefined}
          aria-describedby={errors.email ? 'err-email' : undefined}
          class={input}
        />
        {#if errors.email}<p id="err-email" class={errorText}>{errors.email}</p>{/if}
      </div>

      <div>
        <label for="q-timeline" class="font-medium text-slate">Timeline (optional)</label>
        <select id="q-timeline" name="timeline" bind:value={values.timeline} class={input}>
          <option value="">Choose one</option>
          {#each timelines as t (t)}<option value={t}>{t}</option>{/each}
        </select>
      </div>

      <div>
        <label for="q-notes" class="font-medium text-slate">Notes (optional)</label>
        <textarea
          id="q-notes"
          name="notes"
          rows="4"
          maxlength={LIMITS.notes}
          bind:value={values.notes}
          aria-invalid={errors.notes ? 'true' : undefined}
          aria-describedby={errors.notes ? 'err-notes' : undefined}
          class={input}></textarea>
        {#if errors.notes}<p id="err-notes" class={errorText}>{errors.notes}</p>{/if}
      </div>

      <!-- Honeypot: hidden from people and assistive tech; bots tend to fill it. -->
      <div class="absolute -left-[9999px]" aria-hidden="true">
        <label for="q-website">Leave this field empty</label>
        <input
          id="q-website"
          name="website"
          type="text"
          maxlength="100"
          tabindex="-1"
          autocomplete="off"
          bind:value={values.website}
        />
      </div>

      <p class="font-medium text-slate">
        Have yard photos? <a href={smsHref} class="underline underline-offset-4">
          Text 2–3 pics to {phoneDisplay}.
        </a>
      </p>
      <p class="text-bluestone">We'll get back to you with a ballpark within 24 hours.</p>

      <button
        type="submit"
        disabled={status === 'sending'}
        class="inline-flex min-h-12 w-full scroll-mb-24 items-center justify-center rounded-[3px] border border-slate bg-slate px-6 text-base font-semibold text-limestone hover:bg-bluestone disabled:opacity-70 sm:w-auto"
      >
        {status === 'sending' ? 'Sending…' : 'Request a free estimate'}
      </button>
      {#if stubMode}
        <p class="text-sm text-bluestone">Preview: form not connected</p>
      {/if}
    </div>

    <div id="quote-status" aria-live="polite" class="mt-4">
      {#if status === 'error'}
        <p class="font-medium text-red-800" role="alert">
          Sorry, that didn't go through. Please call or text {phoneDisplay}.
        </p>
      {:else if Object.keys(errors).length}
        <p class="font-medium text-red-800">Please fix the highlighted fields.</p>
      {/if}
    </div>
  </form>
{/if}

<style>
  /* Details stay hidden until a project type is picked. */
  .details {
    display: none;
  }
  .quote-form:has(input[name='projectType']:checked) .details {
    display: block;
    position: relative;
  }
</style>
