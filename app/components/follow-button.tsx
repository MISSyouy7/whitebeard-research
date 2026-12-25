'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { CopyAccount } from './navigation';

const qrImage = `${process.env.NEXT_PUBLIC_PAGES_BASE_PATH || ''}/brand/wechat-follow.jpg`;

function ShareButton() {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [url, setUrl] = useState('');
  const [feedback, setFeedback] = useState('');

  async function sharePage() {
    // Share the public page, not private query parameters or browser state.
    const pageUrl = new URL(window.location.pathname + window.location.hash, window.location.origin).href;
    const data = { title: document.title || '路见资本', url: pageUrl };
    if (typeof navigator.share === 'function') {
      try {
        if (!navigator.canShare || navigator.canShare(data)) {
          await navigator.share(data);
          return;
        }
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return;
      }
    }
    setUrl(pageUrl);
    setFeedback('');
    dialog.current?.showModal();
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setFeedback('链接已复制，发送给朋友即可。');
    } catch {
      setFeedback('请长按或选中上方链接，手动复制。');
    }
  }

  return <>
    <button ref={trigger} type="button" className="lj-share-button" onClick={sharePage} aria-label="分享当前网页">
      <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 15V3m-4 4 4-4 4 4M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>
      分享
    </button>
    <dialog ref={dialog} className="lj-follow-dialog" aria-labelledby="share-title" onClose={() => trigger.current?.focus()} onClick={event => {
      if (event.target === event.currentTarget) dialog.current?.close();
    }}>
      <div className="lj-follow-dialog-inner">
        <div className="lj-follow-dialog-heading">
          <span className="lj-kicker">将研究分享给朋友</span>
          <button type="button" aria-label="关闭分享" onClick={() => dialog.current?.close()}>×</button>
        </div>
        <h2 id="share-title">分享路见资本</h2>
        <p className="lj-follow-intro">复制链接发送给朋友。在微信内，也可点击右上角菜单，选择发送给朋友或分享到朋友圈。</p>
        <input className="lj-share-url" aria-label="分享链接" readOnly value={url} onFocus={event => event.currentTarget.select()} />
        <button className="lj-nav-cta lj-share-copy" type="button" onClick={copyLink}>复制链接</button>
        <p className="lj-follow-instructions" role="status">{feedback}</p>
      </div>
    </dialog>
  </>;
}

export function FollowButton() {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = previous; };
  }, [open]);

  return <div className="lj-header-actions">
    <button ref={trigger} type="button" className="lj-nav-cta" aria-haspopup="dialog" onClick={() => {
      setImageFailed(false);
      dialog.current?.showModal();
      setOpen(true);
    }}>关注路见 <span aria-hidden="true">↗</span></button>
    <ShareButton />
    <dialog ref={dialog} className="lj-follow-dialog" aria-labelledby="follow-title" aria-describedby="follow-instructions" onClose={() => {
      setOpen(false);
      trigger.current?.focus();
    }} onClick={event => {
      if (event.target === event.currentTarget) dialog.current?.close();
    }} onKeyDown={event => {
      if (event.key !== 'Tab') return;
      const controls = event.currentTarget.querySelectorAll<HTMLElement>('button:not(:disabled), a[href]');
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    }}>
      <div className="lj-follow-dialog-inner">
        <div className="lj-follow-dialog-heading">
          <span className="lj-kicker">把研究，带到微信里</span>
          <button type="button" aria-label="关闭关注卡片" onClick={() => dialog.current?.close()}>×</button>
        </div>
        <h2 id="follow-title">在微信，继续看路见。</h2>
        <p className="lj-follow-intro">关注「路见资本」公众号，继续阅读产业与公司的生意。</p>
        {!imageFailed && <>
          <a className="lj-follow-qr" href={qrImage} target="_blank" rel="noopener noreferrer" aria-label="查看路见资本公众号二维码原图（新窗口）">
            <Image src={qrImage} width={1086} height={1164} alt="路见资本公众号二维码，请使用微信扫描" unoptimized onError={() => setImageFailed(true)} />
          </a>
          <div className="lj-follow-qr-actions">
            <a href={qrImage} target="_blank" rel="noopener noreferrer">查看原图 <span aria-hidden="true">↗</span></a>
            <a href={qrImage} download="路见资本公众号二维码.jpg">保存二维码 <span aria-hidden="true">↓</span></a>
          </div>
        </>}
        <p id="follow-instructions" className="lj-follow-instructions" role={imageFailed ? 'status' : undefined}>{imageFailed ? '二维码暂时无法加载，可复制公众号名称，到微信搜索关注。' : '电脑用微信扫一扫；微信内可长按识别，其他浏览器可保存图片后，在微信「扫一扫」中从相册选择。'}</p>
        <div className="lj-follow-fallback">
          <span>微信「搜一搜」→「公众号」→「路见资本」</span>
          <CopyAccount />
        </div>
      </div>
    </dialog>
  </div>;
}
