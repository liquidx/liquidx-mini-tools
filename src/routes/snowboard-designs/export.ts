/** Serialises a drawing at true size (1 unit = 1 mm), with linked images embedded. */
export async function svgFile(svg: SVGSVGElement): Promise<Blob> {
	const copy = svg.cloneNode(true) as SVGSVGElement;
	const { width, height } = svg.viewBox.baseVal;
	copy.setAttribute('width', `${width}mm`);
	copy.setAttribute('height', `${height}mm`);
	copy.removeAttribute('class');

	const images = [...copy.querySelectorAll('image')];
	const embedded = new Map<string, Promise<string>>();
	for (const image of images) {
		const href = image.getAttribute('href') ?? '';
		if (!embedded.has(href)) embedded.set(href, dataUrl(href));
		image.setAttribute('href', await embedded.get(href)!);
	}

	return new Blob([new XMLSerializer().serializeToString(copy)], { type: 'image/svg+xml' });
}

async function dataUrl(href: string): Promise<string> {
	const response = await fetch(href);
	if (!response.ok) throw new Error(`Could not load ${href}: ${response.status}`);
	const blob = await response.blob();
	return new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onload = () => resolve(reader.result as string);
		reader.onerror = () => reject(reader.error);
		reader.readAsDataURL(blob);
	});
}

export function download(blob: Blob, name: string) {
	const url = URL.createObjectURL(blob);
	const link = document.createElement('a');
	link.href = url;
	link.download = name;
	link.click();
	setTimeout(() => URL.revokeObjectURL(url), 1000);
}
