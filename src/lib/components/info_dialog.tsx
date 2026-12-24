import { XIcon } from 'lucide-react';
import { useRef } from 'react';

const animation =
	'transition transition-discrete duration-150 opacity-0 translate-y-[100px] open:opacity-100 open:translate-y-0 starting:open:opacity-0 starting:open:translate-y-[100px]';

export function InfoDialog() {
	const dialog = useRef<HTMLDialogElement>(null);
	const close = () => dialog.current?.close();

	return (
		<>
			<button
				type="button"
				className="text-secondary-500"
				onClick={() => dialog.current?.showModal()}
			>
				Mugi Khan
			</button>
			{/* Escape closes a modal dialog, so the backdrop click needs no key handler. */}
			{/* oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions */}
			<dialog
				ref={dialog}
				aria-labelledby="info-dialog-title"
				aria-describedby="info-dialog-description"
				className={`card bg-surface-100-900 text-inherit w-[calc(100%-2rem)] max-w-xl m-auto shadow-xl backdrop:bg-surface-50-950/50 ${animation}`}
				// The padding is on the child, so a click on the dialog itself is a click on the backdrop.
				onClick={(event) => event.target === event.currentTarget && close()}
			>
				<div className="p-4 space-y-4">
					<header className="flex justify-between items-center">
						<h2 id="info-dialog-title" className="text-lg font-bold">
							For the love of my life, Ayesha ❤️
						</h2>
						<button
							type="button"
							aria-label="Close"
							className="btn-icon hover:preset-tonal box-content size-(--text-base) p-2"
							onClick={close}
						>
							<XIcon className="size-4" />
						</button>
					</header>
					<div id="info-dialog-description">Forever and always.</div>
				</div>
			</dialog>
		</>
	);
}
