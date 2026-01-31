import { cn } from '@/lib/cn';

export function Label({
	children,
	htmlFor,
}: {
	children: React.ReactNode;
	htmlFor?: string;
}) {
	return (
		<label htmlFor={htmlFor} className="text-xs font-medium tracking-wide text-white/70">
			{children}
		</label>
	);
}

export function Input({ className, ...props }: React.ComponentProps<'input'>) {
	return (
		<input
			className={cn(
				'h-10 w-full rounded-xl border border-white/10 bg-black/60 px-3 text-sm text-white placeholder:text-white/35',
				'outline-none ring-0 focus:border-fuchsia-400/50 focus:shadow-[0_0_0_4px_rgba(217,70,239,0.12)]',
				className,
			)}
			{...props}
		/>
	);
}

export function Button({
	className,
	variant = 'primary',
	...props
}: React.ComponentProps<'button'> & {
	variant?: 'primary' | 'ghost';
}) {
	return (
		<button
			className={cn(
				'inline-flex h-10 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition',
				'disabled:cursor-not-allowed disabled:opacity-60',
				variant === 'primary'
					? 'bg-gradient-to-r from-fuchsia-500 to-cyan-400 text-black shadow-[0_0_24px_rgba(34,211,238,0.18)] hover:brightness-110'
					: 'border border-white/10 bg-white/5 text-white hover:bg-white/10',
				className,
			)}
			{...props}
		/>
	);
}

export function Help({ children }: { children: React.ReactNode }) {
	return <p className="text-xs text-white/50">{children}</p>;
}

export function Row({ children }: { children: React.ReactNode }) {
	return <div className="grid grid-cols-1 gap-3 md:grid-cols-2">{children}</div>;
}
