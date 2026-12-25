import { parseCoupon, type Coupon } from '../lib/coupon-loader';

const couponFiles = import.meta.glob<string>('#lib/coupons/*.md', {
	query: '?raw',
	import: 'default',
	eager: true
});

export function load() {
	const coupons: Coupon[] = Object.entries(couponFiles)
		.map(([path, source]) => {
			const filename = path.split('/').at(-1);
			const id = filename?.replace(/\.md$/, '');

			if (!id) {
				throw new Error(`Could not determine a coupon ID from "${path}".`);
			}

			return parseCoupon(id, source);
		})
		.sort((a, b) => a.title.localeCompare(b.title));

	return { coupons };
}
