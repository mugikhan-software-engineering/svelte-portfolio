import { XIcon } from 'lucide-react';
import { useRef } from 'react';

export function InfoDialog() {
	const dialog = useRef<HTMLDialogElement>(null);
	const close = () => dialog.current?.close();

	return (
		<>
			<button type="button" className="footer-name" onClick={() => dialog.current?.showModal()}>
				Mugi Khan
			</button>
			{/* Escape closes a modal dialog, so the backdrop click needs no key handler. */}
			{/* oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions */}
			<dialog
				ref={dialog}
				aria-labelledby="info-dialog-title"
				aria-describedby="info-dialog-description"
				className="info-dialog"
				// The padding is on the child, so a click on the dialog itself is a click on the backdrop.
				onClick={(event) => event.target === event.currentTarget && close()}
			>
				<div className="info-dialog-body">
					<header>
						<h2 id="info-dialog-title">For the love of my life, Ayesha ❤️</h2>
						<button type="button" aria-label="Close" onClick={close}>
							<XIcon size={24} />
						</button>
					</header>
					<div id="info-dialog-description">Forever and always.</div>
				</div>
			</dialog>
		</>
	);
}
