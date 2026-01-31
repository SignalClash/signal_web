import { cn } from '@/lib/cn';

export function NeonCard({
	title,
	children,
	className,
}: {
	title?: string;
	children: React.ReactNode;
	className?: string;
}) {
	return (
		<section
			className={cn(
				'relative overflow-hidden rounded-2xl border border-white/10 bg-black/40 p-5 backdrop-blur',
				'shadow-[0_0_0_1px_rgba(255,255,255,0.06),0_0_40px_rgba(124,58,237,0.18)]',
				className,
			)}
		>
			<div className="pointer-events-none absolute inset-0 opacity-60">
				<div className="absolute -top-40 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-fuchsia-500/25 blur-3xl" />
				<div className="absolute -bottom-40 left-10 h-72 w-72 rounded-full bg-cyan-400/20 blur-3xl" />
			</div>
			{title ? (
				<div className="relative mb-4 flex items-center gap-2">
					<div className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_14px_rgba(52,211,153,0.8)]" />
					<h2 className="text-sm font-semibold tracking-wide text-white/90">{title}</h2>
				</div>
			) : null}
			<div className="relative">{children}</div>
		</section>
	);
}
