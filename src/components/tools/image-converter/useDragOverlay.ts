import { useEffect, useRef, useState } from 'react';

// Returns true while the user is dragging files over the browser window.
// Handles the quirk that dragleave fires for every child element by tracking
// enter/leave depth rather than relying on a single event.
//
// The onDrop callback is called for drops that land outside the UploadPanel
// (e.g. on the preview, sidebar, or page background). The UploadPanel handles
// drops that land directly inside it and calls e.stopPropagation() to opt out
// of this handler — but the capture-phase listener on window still fires first
// to reset state and always block the browser's default "open file" behaviour.
export function useDragOverlay(onDrop: (files: FileList) => void): boolean {
  const [isDragging, setIsDragging] = useState(false);
  const depth = useRef(0);
  // Stable ref so listeners don't need to re-register when the callback changes.
  const onDropRef = useRef(onDrop);
  onDropRef.current = onDrop;

  useEffect(() => {
    const isFileDrag = (e: DragEvent) =>
      e.dataTransfer?.types.includes('Files') ?? false;

    const onEnter = (e: DragEvent) => {
      if (!isFileDrag(e)) return;
      e.preventDefault(); // required to designate the window as a drop target
      depth.current += 1;
      setIsDragging(true);
    };

    const onLeave = (e: DragEvent) => {
      // Ignore leaves that aren't part of a file drag
      if (!isFileDrag(e) && depth.current === 0) return;
      depth.current -= 1;
      if (depth.current <= 0) {
        depth.current = 0;
        setIsDragging(false);
      }
    };

    const onDragOver = (e: DragEvent) => {
      // Must preventDefault on dragover to keep the target valid every frame.
      e.preventDefault();
      e.stopPropagation();
    };

    // ── Capture-phase drop on window ──────────────────────────────
    // Fires BEFORE any React onDrop handler or child event listener.
    // Always: resets the overlay state and prevents the browser from opening
    // the file in a new tab.  Does NOT call addFiles — that is left to the
    // bubble-phase handler below (for background drops) or to the UploadPanel
    // component (for drops directly on the upload zone).
    const onDropCapture = (e: DragEvent) => {
      e.preventDefault(); // block browser default on every drop, no exceptions
      depth.current = 0;
      setIsDragging(false);
    };

    // ── Bubble-phase drop on document ─────────────────────────────
    // Fires AFTER element-level handlers.  When a drop lands on the
    // UploadPanel's drop zone, that component calls e.stopPropagation() so
    // this handler is skipped (the UploadPanel already added the files).
    // When a drop lands anywhere else on the page this handler runs and
    // delivers the files to the queue.
    const onDropBubble = (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const files = e.dataTransfer?.files;
      if (files && files.length > 0) {
        onDropRef.current(files);
      }
    };

    document.addEventListener('dragenter', onEnter);
    document.addEventListener('dragleave', onLeave);
    document.addEventListener('dragover', onDragOver);
    window.addEventListener('drop', onDropCapture, { capture: true });
    document.addEventListener('drop', onDropBubble);

    return () => {
      document.removeEventListener('dragenter', onEnter);
      document.removeEventListener('dragleave', onLeave);
      document.removeEventListener('dragover', onDragOver);
      window.removeEventListener('drop', onDropCapture, { capture: true });
      document.removeEventListener('drop', onDropBubble);
    };
  }, []); // empty — listeners are stable; callback is accessed via ref

  return isDragging;
}
