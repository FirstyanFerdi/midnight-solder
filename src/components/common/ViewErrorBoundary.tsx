import React from 'react';
import { Download, Home, RefreshCw, ShieldAlert } from 'lucide-react';
import { SAFE_MODE_LOG_KEY } from '../../data/balance';

interface ViewErrorBoundaryProps {
  viewName: string;
  onRecoverToMenu?: () => void;
  children: React.ReactNode;
}

interface ViewErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
  errorStack: string;
}

/**
 * Pembatas error per tampilan agar kegagalan render tidak pernah menampilkan layar putih.
 */
export class ViewErrorBoundary extends React.Component<
  ViewErrorBoundaryProps,
  ViewErrorBoundaryState
> {
  public constructor(props: ViewErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      errorMessage: '',
      errorStack: '',
    };
  }

  public static getDerivedStateFromError(error: Error): ViewErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'Terjadi gangguan tak terduga pada komponen tampilan.',
      errorStack: error?.stack || '',
    };
  }

  public componentDidCatch(error: Error, info: React.ErrorInfo): void {
    try {
      if (typeof localStorage !== 'undefined') {
        const entry = {
          at: new Date().toISOString(),
          viewName: this.props.viewName,
          message: error?.message ?? 'Unknown error',
          componentStack: info?.componentStack ?? '',
        };
        localStorage.setItem(SAFE_MODE_LOG_KEY, JSON.stringify(entry));
      }
    } catch {
      // Abaikan jika penyimpanan lokal dibatasi
    }
  }

  private handleResetView = () => {
    this.setState({ hasError: false, errorMessage: '', errorStack: '' });
  };

  private handleExportLog = () => {
    const payload = JSON.stringify(
      {
        app: 'Midnight Solder',
        viewName: this.props.viewName,
        timestamp: new Date().toISOString(),
        message: this.state.errorMessage,
        stack: this.state.errorStack,
      },
      null,
      2
    );
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `midnight-solder-error-${this.props.viewName.toLowerCase()}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  public render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div
        role="alert"
        className="flex-1 min-h-0 flex items-center justify-center p-6 bg-[#0F1423] text-[#EAE4D3]"
      >
        <div className="retro-panel max-w-lg w-full rounded-xl border-2 border-[#E05A47]/80 bg-[#161B2C] p-6 space-y-4">
          <div className="flex items-center gap-2.5 text-[#E05A47]">
            <ShieldAlert className="w-6 h-6 shrink-0" aria-hidden="true" />
            <div>
              <h2 className="font-pixel-heading text-base font-bold text-[#F5A623]">
                Sirkuit Tampilan ({this.props.viewName}) Sempat Korslet
              </h2>
              <p className="text-xs font-mono text-[#EAE4D3]/70">
                Tenang—komponen di laci dan save utamamu aman di tempatnya.
              </p>
            </div>
          </div>

          <div className="rounded-lg bg-[#080B14] border border-[#EAE4D3]/15 p-3 text-xs font-mono text-[#FFC4A8] break-words">
            {this.state.errorMessage}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={this.handleResetView}
              className="retro-btn px-3.5 py-2 rounded-lg bg-[#4EF0D0] text-[#0F1423] text-xs font-bold inline-flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Muat Ulang Tampilan</span>
            </button>
            {this.props.onRecoverToMenu && (
              <button
                type="button"
                onClick={() => {
                  this.handleResetView();
                  this.props.onRecoverToMenu?.();
                }}
                className="retro-btn px-3.5 py-2 rounded-lg bg-[#1A3B3A] border border-[#F5A623]/60 text-[#F5A623] text-xs font-bold inline-flex items-center gap-1.5"
              >
                <Home className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Kembali ke Layar Judul</span>
              </button>
            )}
            <button
              type="button"
              onClick={this.handleExportLog}
              className="retro-btn px-3.5 py-2 rounded-lg bg-[#0F1423] border border-[#EAE4D3]/25 text-[#EAE4D3] text-xs font-mono inline-flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5 text-[#4EF0D0]" aria-hidden="true" />
              <span>Ekspor Log Error (.json)</span>
            </button>
          </div>
        </div>
      </div>
    );
  }
}
