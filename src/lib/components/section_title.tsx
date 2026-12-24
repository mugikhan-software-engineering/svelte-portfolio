export function SectionTitle({ title, subtitle }: { title: string; subtitle: string }) {
	return (
		<div className="section-title">
			<div className="title-eyebrow">
				<span className="eyebrow-line"></span>
				<span className="eyebrow-text text-primary">{title}</span>
				<span className="eyebrow-line"></span>
			</div>
			<h2 className="title-heading">{subtitle}</h2>
		</div>
	);
}
