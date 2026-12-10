'use client';
import { useEffect, useRef, useState } from 'react';
import type { Artwork } from '@amal/shared';
import { useLanguage } from '@/lib/i18n';
import { request } from './api';

type Ticket = {id:string;url:string;fields:Record<string,string>};
type Pending = {file:File;ticket:Ticket|null;uploaded:boolean};

export function useArtworkUpload(onReady: (image: Artwork['image']) => void) {
  const { t } = useLanguage();
  const [busy,setBusy] = useState(false);
  const [progress,setProgress] = useState(0);
  const [status,setStatus] = useState('');
  const [error,setError] = useState('');
  const [retryable,setRetryable] = useState(false);
  // The chosen file is shown straight away; it gives way once the finished image has loaded.
  const [preview,setPreview] = useState('');
  const shown = useRef('');
  const show = (url:string) => { if (shown.current) URL.revokeObjectURL(shown.current); shown.current = url; setPreview(url); };
  const pending = useRef<Pending|null>(null);
  const controller = useRef<AbortController|null>(null);
  const live = useRef(true), locked = useRef(false);
  const ready = useRef(onReady);
  ready.current = onReady;
  useEffect(() => {
    live.current = true;
    return () => { live.current = false; controller.current?.abort(); if (shown.current) URL.revokeObjectURL(shown.current); };
  }, []);
  async function run() {
    const task = pending.current;
    if (!task || locked.current) return;
    locked.current = true;
    const abort = new AbortController();
    controller.current = abort;
    const timeout = setTimeout(() => abort.abort(), 90000);
    setBusy(true); setError(''); setRetryable(false); setStatus(''); setProgress(task.uploaded ? 85 : 0);
    try {
      if (!task.uploaded) {
        // A new ticket lets a failed transfer retry even after its original signature expires.
        task.ticket = await request<Ticket>('uploads','POST',{contentType:task.file.type},abort.signal);
        const form = new FormData();
        Object.entries(task.ticket.fields).forEach(([key,value]) => form.append(key,value));
        form.append('file',task.file);
        await new Promise<void>((resolve,reject) => {
          const xhr = new XMLHttpRequest();
          const cancel = () => xhr.abort();
          xhr.open('POST',task.ticket!.url);
          xhr.timeout = 60000;
          xhr.upload.onprogress = event => {
            if (live.current && event.lengthComputable) setProgress(Math.round(event.loaded / event.total * 85));
          };
          xhr.onload = () => xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error('transfer'));
          xhr.onerror = xhr.ontimeout = xhr.onabort = () => reject(new Error('transfer'));
          xhr.onloadend = () => abort.signal.removeEventListener('abort',cancel);
          abort.signal.addEventListener('abort',cancel,{once:true});
          if (abort.signal.aborted) { reject(new Error('cancelled')); return; }
          xhr.send(form);
        });
        task.uploaded = true;
      }
      setProgress(85); setStatus(t('Preparing your image…','جارٍ تجهيز الصورة…'));
      const image = await request<Artwork['image']>('uploads/'+task.ticket!.id+'/complete','POST',undefined,abort.signal);
      if (!live.current || abort.signal.aborted) return;
      ready.current(image);
      pending.current = null;
      const finished = new Image();
      finished.onload = finished.onerror = () => { if (live.current) show(''); };
      finished.src = image.detail;
      setProgress(100);
      setStatus(t('Image ready. Save your work to keep this change.','الصورة جاهزة. احفظي العمل للاحتفاظ بالتغيير.'));
    } catch {
      if (live.current) {
        setError(t('Your image could not finish uploading. Your edits remain in this editor. Retry or choose another image.',
          'تعذّر إكمال رفع الصورة. تعديلاتكِ محفوظة داخل المحرّر. أعيدي المحاولة أو اختاري صورة أخرى.'));
        setStatus(''); setRetryable(true);
      }
    } finally {
      clearTimeout(timeout);
      locked.current = false;
      if (live.current) setBusy(false);
    }
  }
  const upload = (file:File) => {
    if (locked.current) return;
    if (!['image/jpeg','image/png','image/webp'].includes(file.type) || !file.size || file.size > 12*1024*1024) {
      setError(t('Choose a JPEG, PNG or WebP smaller than 12 MB.','اختاري JPEG أو PNG أو WebP أصغر من ١٢ ميغابايت.'));
      return;
    }
    pending.current = {file,ticket:null,uploaded:false};
    show(URL.createObjectURL(file));
    void run();
  };
  return {busy,progress,status,error,retryable,preview,upload,retry:run};
}
