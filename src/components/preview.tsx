import { useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "./icon";

export function Preview({ title, children, onClose }: {
  title: string;
  children: ReactNode;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  return (
    <dialog ref={dialog} className="preview-dialog" onClose={onClose} aria-label={title}
      onClick={(event) => { if (event.target === dialog.current) dialog.current.close(); }}>
      <div className="preview-body">
        <header>
          <h2>{title}</h2>
          <button className="icon-button" aria-label="Закрыть" onClick={() => dialog.current?.close()}>
            <Icon name="close" />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  );
}

export function Artwork({ image, large = false }: { image: string; large?: boolean }) {
  const [failed, setFailed] = useState(false);
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const url = image.startsWith("/") && !image.startsWith("//") ? site + image : image;
  if (failed || !url) {
    return <span className="artwork missing"><Icon name="photo" /></span>;
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img className={large ? "preview" : "artwork"} alt="" src={url} loading="lazy"
      referrerPolicy="no-referrer" onError={() => setFailed(true)} />
  );
}
