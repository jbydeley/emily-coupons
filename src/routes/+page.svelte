<script lang="ts">
	import { onMount } from 'svelte';
	import type { Coupon } from '../lib/coupon-loader';
	import type { PageProps } from './$types';

	const maxUses = 3;
	const storageKey = 'christmas-coupon-uses';

	let { data }: PageProps = $props();
	let confirmDialog = $state<HTMLDialogElement>();
	let cardStack = $state<HTMLDivElement>();
	let selectedCouponId = $state<string | null>(null);
	let remainingUses = $state<Record<string, number>>({});
	let visibleCoupons = $derived(data.coupons.filter((coupon) => usesFor(coupon.id) > 0));
	let selectedCoupon = $derived(
		visibleCoupons.find((coupon) => coupon.id === selectedCouponId) ?? visibleCoupons[0] ?? null
	);

	onMount(() => {
		const savedUses = localStorage.getItem(storageKey);
		if (!savedUses) return;

		try {
			const parsedUses: unknown = JSON.parse(savedUses);
			if (typeof parsedUses !== 'object' || parsedUses === null || Array.isArray(parsedUses))
				return;

			remainingUses = Object.fromEntries(
				Object.entries(parsedUses).filter(
					([id, uses]) =>
						data.coupons.some((coupon) => coupon.id === id) &&
						typeof uses === 'number' &&
						Number.isInteger(uses) &&
						uses >= 0 &&
						uses <= maxUses
				)
			);
		} catch {
			localStorage.removeItem(storageKey);
		}
	});

	function usesFor(couponId: string) {
		return remainingUses[couponId] ?? maxUses;
	}

	function selectCoupon(coupon: Coupon) {
		selectedCouponId = coupon.id;

		// Below this width the card sits under the list (see the media query), often off screen.
		if (window.matchMedia('(max-width: 700px)').matches) {
			const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
			cardStack?.scrollIntoView({ behavior: reduceMotion ? 'instant' : 'smooth', block: 'start' });
		}
	}

	function redeemCoupon() {
		confirmDialog?.close();
		if (!selectedCoupon) return;

		const currentUses = usesFor(selectedCoupon.id);
		const nextUses = { ...remainingUses, [selectedCoupon.id]: currentUses - 1 };

		remainingUses = nextUses;
		localStorage.setItem(storageKey, JSON.stringify(nextUses));

		if (currentUses === 1) {
			selectedCouponId = null;
		}
	}
</script>

<svelte:head>
	<title>Christmas Coupons for Mom</title>
	<meta name="description" content="A collection of Christmas coupons made with love for Mom." />
</svelte:head>

<main>
	<div class="glow glow-one"></div>
	<div class="glow glow-two"></div>
	<div class="forest" aria-hidden="true">
		<div class="tree tree-one">
			<span class="tree-star">★</span><span class="tree-ornament tree-ornament-red"></span><span
				class="tree-ornament tree-ornament-gold"
			></span>
		</div>
		<div class="tree tree-two">
			<span class="tree-star">★</span><span class="tree-ornament tree-ornament-teal"></span><span
				class="tree-ornament tree-ornament-gold"
			></span>
		</div>
		<div class="tree tree-three">
			<span class="tree-star">★</span><span class="tree-ornament tree-ornament-red"></span><span
				class="tree-ornament tree-ornament-teal"
			></span>
		</div>
		<div class="tree tree-four">
			<span class="tree-star">★</span><span class="tree-ornament tree-ornament-gold"></span><span
				class="tree-ornament tree-ornament-red"
			></span>
		</div>
		<div class="tree tree-five">
			<span class="tree-star">★</span><span class="tree-ornament tree-ornament-teal"></span><span
				class="tree-ornament tree-ornament-gold"
			></span>
		</div>
		<div class="tree tree-six">
			<span class="tree-star">★</span><span class="tree-ornament tree-ornament-red"></span><span
				class="tree-ornament tree-ornament-gold"
			></span>
		</div>
	</div>

	<section class="intro" aria-labelledby="page-title">
		<p class="eyebrow"><span aria-hidden="true">✦</span> Made with love</p>
		<h1 id="page-title">Christmas coupons<br />for <em>Mom</em></h1>
		<p class="welcome">Choose a little something whenever you deserve it most.</p>
	</section>

	{#if visibleCoupons.length > 0 && selectedCoupon}
		<section class="coupon-area" aria-label="Choose a coupon">
			<div class="coupon-list" aria-label="Available coupons">
				{#each visibleCoupons as coupon, index (coupon.id)}
					<button
						type="button"
						class:active={selectedCoupon.id === coupon.id}
						onclick={() => selectCoupon(coupon)}
						aria-pressed={selectedCoupon.id === coupon.id}
					>
						<span class="coupon-number">{String(index + 1).padStart(2, '0')}</span>
						<span>{coupon.title}</span>
						<span class="coupon-uses">×{usesFor(coupon.id)}</span>
						<span class="arrow" aria-hidden="true">↗</span>
					</button>
				{/each}
			</div>

			<!-- Every card shares one grid cell, so the area is always as tall as the tallest
			     card and the list does not move when the selection changes. -->
			<div class="card-stack" aria-live="polite" bind:this={cardStack}>
				{#each visibleCoupons as coupon (coupon.id)}
					<article class={['coupon-card', { concealed: coupon.id !== selectedCoupon.id }]}>
						<div class="ticket-cutout top" aria-hidden="true"></div>
						<div class="ticket-cutout bottom" aria-hidden="true"></div>
						<div class="card-heading">
							<p class="card-kicker">A gift just for you</p>
							<span class="remaining-uses" aria-label={`${usesFor(coupon.id)} uses remaining`}>
								×{usesFor(coupon.id)}
							</span>
						</div>
						<div class="ornament" aria-hidden="true">♥</div>
						<h2>{coupon.title}</h2>
						<p class="card-description">{coupon.description}</p>
						<div class="card-footer">
							<span>With love, Emily</span>
							<span aria-hidden="true">✦</span>
						</div>

						<button class="redeem-button" type="button" onclick={() => confirmDialog?.showModal()}>
							Redeem this coupon <span aria-hidden="true">→</span>
						</button>
					</article>
				{/each}
			</div>
		</section>
	{:else if data.coupons.length > 0}
		<section class="empty-state" aria-labelledby="empty-title">
			<span aria-hidden="true">♥</span>
			<h2 id="empty-title">Every coupon has been redeemed</h2>
			<p>Hope you enjoyed every one, Mom. Merry Christmas!</p>
			<p class="signature">With love, Emily</p>
		</section>
	{:else}
		<section class="empty-state" aria-labelledby="empty-title">
			<span aria-hidden="true">✦</span>
			<h2 id="empty-title">The coupon book is waiting</h2>
			<p>Add a Markdown file to <code>src/lib/coupons</code> to create the first coupon.</p>
		</section>
	{/if}

	<dialog class="confirm" bind:this={confirmDialog} aria-labelledby="confirm-title">
		{#if selectedCoupon}
			<h2 id="confirm-title">Redeem “{selectedCoupon.title}”?</h2>
			<p>
				Show this to Emily!
				{#if usesFor(selectedCoupon.id) === 1}
					This is the last one.
				{:else}
					You’ll have {usesFor(selectedCoupon.id) - 1} left.
				{/if}
			</p>
			<div class="confirm-actions">
				<button class="confirm-cancel" type="button" onclick={() => confirmDialog?.close()}>
					Not yet
				</button>
				<button class="confirm-redeem" type="button" onclick={redeemCoupon}>Yes, redeem it</button>
			</div>
		{/if}
	</dialog>
</main>

<style>
	:global(*) {
		box-sizing: border-box;
	}

	:global(body) {
		min-width: 320px;
		margin: 0;
		background: #f5f0e7;
		color: #25352b;
		font-family: 'DM Sans Variable', sans-serif;
	}

	main {
		position: relative;
		/* not hidden: scrollIntoView can scroll a hidden box, and the visitor cannot scroll it back */
		overflow: clip;
		min-height: 100vh;
		padding: clamp(2.5rem, 7vw, 6rem) clamp(1.25rem, 6vw, 7rem);
		background:
			radial-gradient(circle at 50% 15%, rgb(255 255 255 / 0.8), transparent 32rem),
			linear-gradient(180deg, #f9f5ed 0%, #e6efe4 100%);
	}

	.glow {
		position: absolute;
		z-index: 0;
		border-radius: 50%;
		filter: blur(2px);
		pointer-events: none;
	}

	.glow-one {
		top: -16rem;
		right: -10rem;
		width: 35rem;
		height: 35rem;
		background: #d9e7d7;
	}

	.glow-two {
		bottom: -15rem;
		left: -12rem;
		width: 32rem;
		height: 32rem;
		background: #f5dcd3;
	}

	.forest {
		position: fixed;
		z-index: 0;
		inset: 0;
		pointer-events: none;
	}

	.tree {
		position: absolute;
		bottom: -1.25rem;
		width: var(--tree-width);
		height: var(--tree-height);
		filter: drop-shadow(0 0.7rem 0.5rem rgb(24 67 49 / 0.16));
	}

	.tree::before {
		position: absolute;
		inset: 0 0 1.3rem;
		background: linear-gradient(90deg, #1c573e 0%, #2f7a52 48%, #164733 100%);
		clip-path: polygon(
			50% 0%,
			58% 19%,
			52% 19%,
			72% 43%,
			62% 43%,
			91% 75%,
			70% 75%,
			100% 100%,
			0 100%,
			30% 75%,
			9% 75%,
			38% 43%,
			28% 43%,
			48% 19%,
			42% 19%
		);
		content: '';
	}

	.tree::after {
		position: absolute;
		bottom: 0;
		left: calc(50% - 0.55rem);
		width: 1.1rem;
		height: 1.7rem;
		border-radius: 0.15rem 0.15rem 0 0;
		background: #80513d;
		content: '';
	}

	.tree-star {
		position: absolute;
		z-index: 2;
		top: -1.15rem;
		left: 50%;
		color: #eebd4f;
		font-size: clamp(1.45rem, 2.5vw, 2.1rem);
		line-height: 1;
		text-shadow: 0 0 0.6rem rgb(255 222 123 / 0.85);
		transform: translateX(-50%);
	}

	.tree-ornament {
		position: absolute;
		z-index: 2;
		width: clamp(0.55rem, 1vw, 0.85rem);
		aspect-ratio: 1;
		border: 1px solid rgb(255 255 255 / 0.52);
		border-radius: 50%;
		box-shadow:
			inset -0.15rem -0.15rem 0.15rem rgb(0 0 0 / 0.12),
			0 0.15rem 0.2rem rgb(0 0 0 / 0.12);
	}

	.tree-ornament::before {
		position: absolute;
		top: -0.18rem;
		left: 35%;
		width: 30%;
		height: 0.2rem;
		border-radius: 0.1rem;
		background: #d5ad56;
		content: '';
	}

	.tree-ornament-red {
		top: 48%;
		left: 29%;
		background: #ba4139;
	}

	.tree-ornament-gold {
		top: 64%;
		right: 27%;
		background: #e8b74b;
	}

	.tree-ornament-teal {
		top: 58%;
		right: 24%;
		background: #287d76;
	}

	.tree-one {
		--tree-width: clamp(10rem, 19vw, 18rem);
		--tree-height: clamp(16rem, 31vw, 27rem);
		left: -3.5rem;
	}

	.tree-two {
		--tree-width: clamp(7rem, 13vw, 13rem);
		--tree-height: clamp(12rem, 22vw, 20rem);
		left: 15%;
	}

	.tree-three {
		--tree-width: clamp(11rem, 20vw, 19rem);
		--tree-height: clamp(18rem, 33vw, 29rem);
		right: 12%;
	}

	.tree-four {
		--tree-width: clamp(8rem, 14vw, 14rem);
		--tree-height: clamp(13rem, 24vw, 21rem);
		right: -2.5rem;
	}

	.tree-five {
		--tree-width: clamp(6rem, 10vw, 10rem);
		--tree-height: clamp(10rem, 18vw, 16rem);
		bottom: -0.5rem;
		left: 33%;
	}

	.tree-six {
		--tree-width: clamp(5rem, 9vw, 9rem);
		--tree-height: clamp(9rem, 16vw, 14rem);
		bottom: -0.8rem;
		right: 34%;
	}

	.intro,
	.coupon-area,
	.empty-state {
		position: relative;
		z-index: 1;
		max-width: 72rem;
		margin-inline: auto;
	}

	.intro {
		text-align: center;
	}

	.eyebrow,
	.card-kicker {
		margin: 0;
		color: #b8483e;
		font-size: 0.72rem;
		font-weight: 700;
		letter-spacing: 0.16em;
		text-transform: uppercase;
	}

	.eyebrow span {
		margin-right: 0.35rem;
	}

	h1,
	h2 {
		font-family: 'Playfair Display Variable', Georgia, serif;
	}

	h1 {
		max-width: 12ch;
		margin: 0.65rem auto 0;
		font-size: clamp(3rem, 7vw, 5.5rem);
		font-weight: 600;
		letter-spacing: -0.065em;
		line-height: 0.96;
	}

	h1 em {
		color: #b8483e;
		font-weight: 600;
	}

	.welcome {
		max-width: 30rem;
		margin: 1.4rem auto 0;
		color: #617066;
		font-size: 1.04rem;
		line-height: 1.65;
	}

	.coupon-area {
		display: grid;
		grid-template-columns: minmax(15rem, 0.9fr) minmax(18rem, 1.05fr);
		gap: clamp(2rem, 6vw, 6rem);
		align-items: start;
		margin-top: clamp(3rem, 8vw, 5.5rem);
	}

	.coupon-list {
		display: grid;
		gap: 0.55rem;
	}

	.coupon-list button {
		display: grid;
		grid-template-columns: 2rem 1fr auto auto;
		align-items: center;
		gap: 0.6rem;
		width: 100%;
		padding: 1.05rem 0.9rem;
		border: 1px solid transparent;
		border-radius: 0.75rem;
		background: rgb(250 247 240 / 0.85);
		color: #405047;
		font: inherit;
		font-weight: 600;
		text-align: left;
		cursor: pointer;
		transition:
			background 160ms ease,
			border-color 160ms ease,
			transform 160ms ease;
	}

	.coupon-list button:hover,
	.coupon-list button.active {
		border-color: #dfcfc4;
		background: #fffdf9;
		transform: translateX(0.3rem);
	}

	.coupon-list button.active {
		color: #a33e36;
	}

	.coupon-number {
		color: #a98e80;
		font-size: 0.75rem;
		font-weight: 700;
		letter-spacing: 0.08em;
	}

	.coupon-uses,
	.remaining-uses {
		border: 1px solid currentColor;
		border-radius: 999px;
		font-size: 0.75rem;
		font-weight: 700;
		letter-spacing: 0.04em;
		line-height: 1;
	}

	.coupon-uses {
		padding: 0.35rem 0.45rem;
		color: #a33e36;
	}

	.arrow {
		font-size: 1.25rem;
	}

	.card-stack {
		display: grid;
		width: 100%;
		max-width: 29rem;
		justify-self: end;
		scroll-margin-top: 1rem;
	}

	.coupon-card {
		position: relative;
		grid-area: 1 / 1;
		display: flex;
		min-height: 21rem;
		flex-direction: column;
		padding: clamp(1.5rem, 3vw, 2.5rem);
		border: 1px solid #d9b7a8;
		border-radius: 1.3rem;
		background: #b8483e;
		box-shadow: 0 1.5rem 4rem rgb(93 39 31 / 0.25);
		color: #fffaf2;
		isolation: isolate;
		overflow: hidden;
		transition:
			transform 300ms ease,
			filter 300ms ease;
	}

	.coupon-card.concealed {
		visibility: hidden;
	}

	.coupon-card::before {
		position: absolute;
		z-index: -1;
		inset: 0.75rem;
		border: 1px solid rgb(255 250 242 / 0.55);
		border-radius: 0.75rem;
		content: '';
	}

	.coupon-card::after {
		position: absolute;
		z-index: -1;
		top: -7rem;
		right: -5rem;
		width: 17rem;
		height: 17rem;
		border-radius: 50%;
		background: rgb(255 224 160 / 0.16);
		content: '';
	}

	.ticket-cutout {
		position: absolute;
		left: -0.8rem;
		width: 1.6rem;
		height: 1.6rem;
		border-radius: 50%;
		background: #f5f0e7;
	}

	.ticket-cutout.top {
		top: 2.4rem;
	}

	.ticket-cutout.bottom {
		bottom: 2.4rem;
	}

	.coupon-card .card-kicker {
		color: #fffaf2;
	}

	.card-heading {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
	}

	.remaining-uses {
		padding: 0.45rem 0.6rem;
		color: #fffaf2;
	}

	.ornament {
		width: 2.6rem;
		height: 2.6rem;
		margin: 1.2rem 0;
		border: 1px solid rgb(255 250 242 / 0.6);
		border-radius: 50%;
		font-family: Georgia, serif;
		font-size: 1.2rem;
		line-height: 2.5rem;
		text-align: center;
	}

	.coupon-card h2 {
		max-width: 10ch;
		margin: 0;
		font-size: clamp(2.35rem, 5vw, 4rem);
		font-weight: 600;
		letter-spacing: -0.06em;
		line-height: 0.98;
	}

	.card-description {
		max-width: 27rem;
		margin: 1.3rem 0 2rem;
		font-size: 1rem;
		line-height: 1.6;
	}

	.card-footer {
		display: flex;
		justify-content: space-between;
		gap: 1rem;
		margin-top: auto;
		padding-top: 1rem;
		border-top: 1px solid rgb(255 250 242 / 0.35);
		font-family: 'Playfair Display Variable', Georgia, serif;
		font-size: 0.95rem;
		font-style: italic;
	}

	.redeem-button {
		align-self: flex-start;
		margin-top: 1.7rem;
		padding: 0.8rem 1.1rem;
		border: 0;
		border-radius: 999px;
		background: #fffaf2;
		color: #9f3d34;
		font: inherit;
		font-weight: 700;
		cursor: pointer;
		transition:
			transform 160ms ease,
			box-shadow 160ms ease;
	}

	.redeem-button:hover {
		box-shadow: 0 0.5rem 1rem rgb(86 22 18 / 0.25);
		transform: translateY(-2px);
	}

	.empty-state {
		max-width: 34rem;
		margin-top: 5rem;
		padding: 3rem;
		border: 1px dashed #cdb8ac;
		border-radius: 1rem;
		background: rgb(250 247 240 / 0.9);
		text-align: center;
	}

	.empty-state > span {
		color: #b8483e;
		font-size: 1.5rem;
	}

	.empty-state h2 {
		margin: 0.75rem 0 0;
		font-size: 2rem;
	}

	.empty-state p {
		color: #617066;
		line-height: 1.6;
	}

	.empty-state .signature {
		margin-top: 1rem;
		color: #b8483e;
		font-family: 'Playfair Display Variable', Georgia, serif;
		font-style: italic;
	}

	.confirm {
		width: min(26rem, calc(100vw - 2.5rem));
		margin: auto;
		padding: 2rem;
		border: 1px solid #d9b7a8;
		border-radius: 1.3rem;
		background: #fffaf2;
		box-shadow: 0 1.5rem 4rem rgb(93 39 31 / 0.25);
		color: #25352b;
		text-align: center;
	}

	.confirm::backdrop {
		background: rgb(37 53 43 / 0.5);
	}

	.confirm h2 {
		margin: 0;
		font-size: 1.75rem;
		font-weight: 600;
		letter-spacing: -0.03em;
		line-height: 1.15;
	}

	.confirm p {
		margin: 0.9rem 0 0;
		color: #617066;
		line-height: 1.6;
	}

	.confirm-actions {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.75rem;
		margin-top: 1.5rem;
	}

	.confirm-actions button {
		padding: 0.8rem 1.1rem;
		border: 1px solid #b8483e;
		border-radius: 999px;
		font: inherit;
		font-weight: 700;
		cursor: pointer;
	}

	.confirm-cancel {
		background: transparent;
		color: #a33e36;
	}

	.confirm-redeem {
		background: #b8483e;
		color: #fffaf2;
	}

	code {
		font-size: 0.85em;
	}

	button:focus-visible {
		outline: 3px solid #25352b;
		outline-offset: 3px;
	}

	@media (max-width: 700px) {
		.coupon-area {
			grid-template-columns: 1fr;
			gap: 2rem;
		}

		.card-stack {
			justify-self: center;
		}

		.coupon-card {
			min-height: 20rem;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		*,
		*::before,
		*::after {
			transition-duration: 0.01ms !important;
		}
	}
</style>
