// أيقونات SVG احترافية (بستايل Lucide) بدل الإيموجيز — خفيفة، بدون طلبات خارجية،
// كلها بتاخد currentColor فبتتلوّن تلقائياً حسب لون النص المحيط فيها.

const base = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
}

export const MicIcon = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...base} className={className}>
    <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
    <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
    <line x1="12" x2="12" y1="19" y2="22" />
  </svg>
)

export const StopIcon = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className}>
    <rect x="6" y="6" width="12" height="12" rx="2" />
  </svg>
)

export const Volume2Icon = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...base} className={className}>
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
    <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
    <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
  </svg>
)

export const VolumeXIcon = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...base} className={className}>
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
    <line x1="22" x2="16" y1="9" y2="15" />
    <line x1="16" x2="22" y1="9" y2="15" />
  </svg>
)

export const CloseIcon = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...base} className={className}>
    <line x1="18" x2="6" y1="6" y2="18" />
    <line x1="6" x2="18" y1="6" y2="18" />
  </svg>
)

export const ExpandIcon = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...base} className={className}>
    <polyline points="15 3 21 3 21 9" />
    <polyline points="9 21 3 21 3 15" />
    <line x1="21" x2="14" y1="3" y2="10" />
    <line x1="3" x2="10" y1="21" y2="14" />
  </svg>
)

export const ChatBubbleIcon = ({ size = 22, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...base} className={className}>
    <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
  </svg>
)

export const ArrowUpIcon = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...base} className={className}>
    <line x1="12" x2="12" y1="19" y2="5" />
    <polyline points="5 12 12 5 19 12" />
  </svg>
)

export const ArrowRightIcon = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...base} className={className}>
    <line x1="5" x2="19" y1="12" y2="12" />
    <polyline points="12 5 19 12 12 19" />
  </svg>
)

export const SendIcon = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...base} className={className}>
    <path d="m22 2-7 20-4-9-9-4Z" />
    <path d="M22 2 11 13" />
  </svg>
)

export const PaperclipIcon = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...base} className={className}>
    <path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />
  </svg>
)

export const AudioWaveIcon = ({ size = 20, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...base} className={className}>
    <line x1="4" x2="4" y1="10" y2="14" />
    <line x1="8" x2="8" y1="6" y2="18" />
    <line x1="12" x2="12" y1="3" y2="21" />
    <line x1="16" x2="16" y1="6" y2="18" />
    <line x1="20" x2="20" y1="10" y2="14" />
  </svg>
)

export const ImageIcon = ({ size = 16, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...base} className={className}>
    <rect x="3" y="3" width="18" height="18" rx="2" />
    <circle cx="9" cy="9" r="2" />
    <path d="m21 15-3.5-3.5a2 2 0 0 0-2.83 0L5 21" />
  </svg>
)

export const LinkIcon = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...base} className={className}>
    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
  </svg>
)

export const ClipboardCheckIcon = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...base} className={className}>
    <rect x="8" y="2" width="8" height="4" rx="1" />
    <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
    <path d="m9 14 2 2 4-4" />
  </svg>
)

export const BarChartIcon = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...base} className={className}>
    <line x1="6" x2="6" y1="20" y2="10" />
    <line x1="12" x2="12" y1="20" y2="4" />
    <line x1="18" x2="18" y1="20" y2="14" />
  </svg>
)

export const PlusIcon = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...base} className={className}>
    <line x1="12" x2="12" y1="5" y2="19" />
    <line x1="5" x2="19" y1="12" y2="12" />
  </svg>
)

export const FileIcon = ({ size = 16, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...base} className={className}>
    <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
    <path d="M14 2v4a2 2 0 0 0 2 2h4" />
  </svg>
)

export const ReportIcon = ({ size = 16, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...base} className={className}>
    <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
    <path d="M14 2v4a2 2 0 0 0 2 2h4" />
    <line x1="8" x2="14" y1="13" y2="13" />
    <line x1="8" x2="14" y1="17" y2="17" />
  </svg>
)

export const SparkleIcon = ({ size = 16, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M12 2c.6 3.4 1.6 5.5 3.2 7.1S18.9 11.4 22 12c-3.4.6-5.5 1.6-7.1 3.2S12.6 18.9 12 22c-.6-3.4-1.6-5.5-3.2-7.1S5.1 12.6 2 12c3.4-.6 5.5-1.6 7.1-3.2S11.4 5.1 12 2Z" />
  </svg>
)

export const MenuIcon = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...base} className={className}>
    <line x1="4" x2="20" y1="6" y2="6" />
    <line x1="4" x2="20" y1="12" y2="12" />
    <line x1="4" x2="20" y1="18" y2="18" />
  </svg>
)

export const PinIcon = ({ size = 16, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...base} className={className}>
    <path d="M12 17v5" />
    <path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1Z" />
  </svg>
)

export const TrashIcon = ({ size = 16, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...base} className={className}>
    <path d="M3 6h18" />
    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
    <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    <line x1="10" x2="10" y1="11" y2="17" />
    <line x1="14" x2="14" y1="11" y2="17" />
  </svg>
)

export const MoreVerticalIcon = ({ size = 16, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...base} className={className}>
    <circle cx="12" cy="5" r="1" />
    <circle cx="12" cy="12" r="1" />
    <circle cx="12" cy="19" r="1" />
  </svg>
)

export const DownloadIcon = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...base} className={className}>
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="7 10 12 15 17 10" />
    <line x1="12" x2="12" y1="15" y2="3" />
  </svg>
)

export const ArrowLeftIcon = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...base} className={className}>
    <line x1="19" x2="5" y1="12" y2="12" />
    <polyline points="12 19 5 12 12 5" />
  </svg>
)

export const ThumbsUpIcon = ({ size = 16, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...base} className={className}>
    <path d="M7 10v12" />
    <path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z" />
  </svg>
)

export const ThumbsDownIcon = ({ size = 16, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...base} className={className}>
    <path d="M17 14V2" />
    <path d="M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88Z" />
  </svg>
)
