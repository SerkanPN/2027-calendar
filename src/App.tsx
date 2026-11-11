import React, { useState, useRef } from 'react';
import { DEFAULT_CONFIG, POSTER_SIZES } from './constants/calendarPresets';
import { PosterConfig } from './types/calendar';
import { StudioHeader } from './components/StudioHeader';
import { PosterArtboard } from './components/PosterArtboard';
import { ThemePresetsTab } from './components/Sidebar/ThemePresetsTab';
import { PhotoUploadTab } from './components/Sidebar/PhotoUploadTab';
import { CalendarEngineTab } from './components/Sidebar/CalendarEngineTab';
import { TypographyColorsTab } from './components/Sidebar/TypographyColorsTab';
import { TextPersonalizeTab } from './components/Sidebar/TextPersonalizeTab';
import { ExportModal } from './components/ExportModal';
import {
  Sparkles,
  Image as ImageIcon,
  Calendar,
  Palette,
  FileText,
  Eye,
  Sliders,
  ZoomIn,
  ZoomOut,
  Maximize2,
  CodeXml,
} from 'lucide-react';
import { downloadStandaloneHtmlFile } from './utils/exportEngine';

type ActiveTab = 'presets' | 'photo' | 'calendar' | 'style' | 'text';

export default function App() {
  const [config, setConfig] = useState<PosterConfig>(DEFAULT_CONFIG);
  const [activeTab, setActiveTab] = useState<ActiveTab>('presets');
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [previewZoom, setPreviewZoom] = useState<number>(1);
  const [mobileViewMode, setMobileViewMode] = useState<'editor' | 'preview'>('editor');

  const artboardRef = useRef<HTMLDivElement>(null);

  const currentSize =
    POSTER_SIZES.find((s) => s.id === config.sizeId) || POSTER_SIZES[0];

  const tabs: { id: ActiveTab; label: string; icon: React.ReactNode }[] = [
    { id: 'presets', label: 'Temalar', icon: <Sparkles className="w-4 h-4" /> },
    { id: 'photo', label: 'Fotoğraf', icon: <ImageIcon className="w-4 h-4" /> },
    { id: 'calendar', label: 'Takvim', icon: <Calendar className="w-4 h-4" /> },
    { id: 'style', label: 'Tasarım', icon: <Palette className="w-4 h-4" /> },
    { id: 'text', label: 'Yazılar', icon: <FileText className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col font-sans select-none">
      {/* Top Main Navigation */}
      <StudioHeader
        config={config}
        onChangeConfig={setConfig}
        onOpenExportModal={() => setIsExportModalOpen(true)}
      />

      {/* Mobile Tab/Preview Toggle */}
      <div className="lg:hidden flex border-b border-neutral-800 bg-neutral-900 px-4 py-2 justify-between items-center z-30">
        <div className="flex bg-neutral-950 p-1 rounded-xl border border-neutral-800">
          <button
            onClick={() => setMobileViewMode('editor')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 ${
              mobileViewMode === 'editor'
                ? 'bg-amber-500 text-neutral-950 shadow-sm'
                : 'text-neutral-400'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Düzenle</span>
          </button>
          <button
            onClick={() => setMobileViewMode('preview')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 ${
              mobileViewMode === 'preview'
                ? 'bg-amber-500 text-neutral-950 shadow-sm'
                : 'text-neutral-400'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Canlı Önizle</span>
          </button>
        </div>

        <button
          onClick={downloadStandaloneHtmlFile}
          className="text-xs text-amber-400 hover:text-amber-300 flex items-center gap-1"
        >
          <CodeXml className="w-3.5 h-3.5" />
          <span>HTML İndir</span>
        </button>
      </div>

      {/* Main Studio Workspace */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden relative">
        {/* SIDEBAR: CONTROLS */}
        <aside
          className={`w-full lg:w-[440px] xl:w-[480px] bg-neutral-900 border-r border-neutral-800 flex flex-col h-[calc(100vh-4rem)] z-20 shrink-0 ${
            mobileViewMode === 'preview' ? 'hidden lg:flex' : 'flex'
          }`}
        >
          {/* Tabs Navigation */}
          <div className="flex border-b border-neutral-800 bg-neutral-950/70 p-2 gap-1 overflow-x-auto">
            {tabs.map((t) => (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`flex-1 py-2 px-2.5 text-xs font-semibold rounded-xl transition-all flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 ${
                  activeTab === t.id
                    ? 'bg-neutral-800 text-amber-300 shadow-sm border border-neutral-700'
                    : 'text-neutral-400 hover:text-neutral-200 hover:bg-neutral-850'
                }`}
              >
                {t.icon}
                <span>{t.label}</span>
              </button>
            ))}
          </div>

          {/* Active Tab Content Panel */}
          <div className="flex-1 overflow-y-auto p-5 space-y-6">
            {activeTab === 'presets' && (
              <ThemePresetsTab config={config} onChangeConfig={setConfig} />
            )}
            {activeTab === 'photo' && (
              <PhotoUploadTab config={config} onChangeConfig={setConfig} />
            )}
            {activeTab === 'calendar' && (
              <CalendarEngineTab config={config} onChangeConfig={setConfig} />
            )}
            {activeTab === 'style' && (
              <TypographyColorsTab config={config} onChangeConfig={setConfig} />
            )}
            {activeTab === 'text' && (
              <TextPersonalizeTab config={config} onChangeConfig={setConfig} />
            )}
          </div>
        </aside>

        {/* MAIN PREVIEW AREA */}
        <main
          className={`flex-1 bg-radial from-neutral-900 via-neutral-950 to-black flex flex-col items-center justify-center p-4 sm:p-8 overflow-auto relative ${
            mobileViewMode === 'editor' ? 'hidden lg:flex' : 'flex'
          }`}
        >
          {/* Floating Dimension & Zoom Info Bar */}
          <div className="sticky top-2 z-10 flex items-center gap-2 bg-neutral-900/85 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-neutral-800 text-xs text-neutral-300 shadow-xl mb-3">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="font-semibold text-neutral-200">{currentSize.name}</span>
            <span className="text-neutral-500">·</span>
            <span className="text-amber-400 font-mono">300 DPI Ultra Net</span>

            {/* Quick Zoom Buttons */}
            <div className="flex items-center gap-1 ml-2 pl-2 border-l border-neutral-800">
              <button
                onClick={() => setPreviewZoom((z) => Math.max(0.6, z - 0.1))}
                className="p-1 hover:text-white transition-colors"
                title="Uzaklaştır"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="font-mono text-[10px] w-9 text-center">
                {Math.round(previewZoom * 100)}%
              </span>
              <button
                onClick={() => setPreviewZoom((z) => Math.min(1.4, z + 0.1))}
                className="p-1 hover:text-white transition-colors"
                title="Yakınlaştır"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setPreviewZoom(1)}
                className="p-1 hover:text-white transition-colors text-[10px]"
                title="Boyutu Sıfırla"
              >
                <Maximize2 className="w-3 h-3" />
              </button>
            </div>
          </div>

          {/* Poster Container Canvas with Scale */}
          <div
            className="w-full flex items-center justify-center transition-transform duration-200"
            style={{ transform: `scale(${previewZoom})`, transformOrigin: 'top center' }}
          >
            <div className="w-full max-w-xl xl:max-w-2xl my-auto">
              <PosterArtboard
                ref={artboardRef}
                config={config}
                size={currentSize}
              />
            </div>
          </div>
        </main>
      </div>

      {/* High-Resolution Export Modal */}
      <ExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        artboardElement={artboardRef.current}
        config={config}
        size={currentSize}
      />
    </div>
  );
}
