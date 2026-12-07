import { useEffect } from 'react';
import { dismissAllCitations, getAppState } from '@/lib/appStore';
import { HyperlinkModal } from './HyperlinkModal';
import { SourceViewerDrawer } from './SourceViewerDrawer';

/**
 * Root mount point for the Citation & In-App Source Viewer System.
 * Mounts both the docked side-by-side SourceViewerDrawer and the floating
 * right-click-native HyperlinkModal, plus global Escape-key dismissal.
 */
export function CitationSystemRoot() {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      const { citationDrawerOpen, hyperlinkPopup } = getAppState();
      if (citationDrawerOpen || hyperlinkPopup) {
        dismissAllCitations();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <>
      <SourceViewerDrawer />
      <HyperlinkModal />
    </>
  );
}
