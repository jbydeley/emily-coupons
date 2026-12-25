export type Coupon = {
	id: string;
	title: string;
	description: string;
};

/**
 * Turns a coupon Markdown file into the data used by the coupon gallery.
 * The first level-one heading is the coupon title; the remaining text is its description.
 */
export function parseCoupon(id: string, source: string): Coupon {
	const lines = source.trim().split(/\r?\n/);
	const titleLine = lines.findIndex((line) => /^#\s+/.test(line));

	if (titleLine === -1) {
		throw new Error(`Coupon "${id}" needs a level-one heading, such as "# Movie night".`);
	}

	const title = lines[titleLine].replace(/^#\s+/, '').trim();
	const description = lines
		.slice(titleLine + 1)
		.join('\n')
		.trim()
		.replace(/\n{2,}/g, '\n')
		.replace(/\n/g, ' ');

	if (!title) {
		throw new Error(`Coupon "${id}" needs a title after its level-one heading.`);
	}

	return { id, title, description };
}
