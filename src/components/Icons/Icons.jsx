// أيقونات SVG احترافية (بستايل Lucide) بدل الإيموجيز — خفيفة، بدون طلبات خارجية،
// كلها بتاخد currentColor فبتتلوّن تلقائياً حسب لون النص المحيط فيها.

const base = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
}

// أيقونات دخول عبر جهات خارجية (Google / Apple / Facebook) — بألوانها الحقيقية، مش currentColor
export const GoogleIcon = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" className={className}>
    <path
      fill="#4285F4"
      d="M23.52 12.27c0-.85-.08-1.66-.22-2.45H12v4.64h6.47a5.54 5.54 0 0 1-2.4 3.63v3h3.87c2.27-2.09 3.58-5.17 3.58-8.82Z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.96-1.07 7.94-2.91l-3.87-3c-1.08.72-2.45 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.96H1.27v3.09A11.998 11.998 0 0 0 12 24Z"
    />
    <path
      fill="#FBBC05"
      d="M5.27 14.28a7.2 7.2 0 0 1 0-4.56V6.63H1.27a12.01 12.01 0 0 0 0 10.74l4-3.09Z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.76 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.69 1.27 6.63l4 3.09C6.22 6.86 8.87 4.75 12 4.75Z"
    />
  </svg>
)

export const FacebookIcon = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" className={className}>
    <path
      fill="#1877F2"
      d="M24 12.07C24 5.71 18.63.5 12 .5S0 5.71 0 12.07C0 17.8 4.39 22.53 10.13 23.5v-8.06H7.08v-3.37h3.05V9.41c0-3.03 1.79-4.71 4.53-4.71 1.31 0 2.68.24 2.68.24v2.97h-1.51c-1.49 0-1.95.94-1.95 1.9v2.26h3.32l-.53 3.37h-2.79V23.5C19.61 22.53 24 17.8 24 12.07Z"
    />
  </svg>
)

export const AppleIcon = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" className={className}>
    <path
      fill="#111"
      d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09Zm3.61-3.325c.833-1.014 1.404-2.424 1.245-3.831-1.207.052-2.662.805-3.52 1.818-.767.896-1.443 2.338-1.26 3.714 1.34.104 2.71-.688 3.535-1.701Z"
    />
  </svg>
)

export const MicIcon = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...base} className={className}>
    <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
    <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
    <line x1="12" x2="12" y1="19" y2="22" />
  </svg>
)

export const CheckIcon = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...base} className={className}>
    <path d="M20 6 9 17l-5-5" />
  </svg>
)

export const MailIcon = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...base} className={className}>
    <rect x="2.5" y="4.5" width="19" height="15" rx="3" />
    <path d="m3.5 6 8.5 6.5L20.5 6" />
  </svg>
)

export const CheckCircleIcon = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...base} className={className}>
    <circle cx="12" cy="12" r="9.5" />
    <path d="m8 12.5 2.7 2.7L16.5 9" />
  </svg>
)

export const LockIcon = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...base} className={className}>
    <rect x="4.5" y="10.5" width="15" height="10" rx="2.5" />
    <path d="M7.5 10.5V7a4.5 4.5 0 0 1 9 0v3.5" />
    <path d="M12 14.5v3" />
  </svg>
)

export const VideoIcon = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...base} className={className}>
    <path d="m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5" />
    <rect x="2" y="6" width="14" height="12" rx="2" />
  </svg>
)

export const RetakeIcon = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...base} className={className}>
    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
    <path d="M3 3v5h5" />
  </svg>
)

export const ScreenShareIcon = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect x="2.5" y="4" width="19" height="12.5" rx="2.5" />
    <path d="M8.5 20.5h7" />
    <path d="M12 16.5v4" />
    <path d="M12 12.5V7.5" />
    <path d="M9.5 10 12 7.5 14.5 10" />
  </svg>
)

export const CameraIcon = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...base} className={className}>
    <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
    <circle cx="12" cy="13" r="3" />
  </svg>
)

export const StopIcon = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className}>
    <rect x="6" y="6" width="12" height="12" rx="2" />
  </svg>
)

export const WarningIcon = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...base} className={className}>
    <path d="m21.73 18-8-14a2 2 0 0 0-3.46 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
    <line x1="12" x2="12" y1="9" y2="13" />
    <line x1="12" x2="12.01" y1="17" y2="17" />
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

export const PencilIcon = ({ size = 16, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...base} className={className}>
    <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
    <path d="m15 5 4 4" />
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

export const ShareIcon = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...base} className={className}>
    <circle cx="18" cy="5" r="3" />
    <circle cx="6" cy="12" r="3" />
    <circle cx="18" cy="19" r="3" />
    <line x1="8.6" x2="15.4" y1="10.5" y2="6.5" />
    <line x1="8.6" x2="15.4" y1="13.5" y2="17.5" />
  </svg>
)

export const ExternalLinkIcon = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...base} className={className}>
    <path d="M15 3h6v6" />
    <path d="M10 14 21 3" />
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
  </svg>
)

export const BookmarkIcon = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...base} className={className}>
    <path d="M19 21 12 16l-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2Z" />
  </svg>
)

export const RefreshIcon = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...base} className={className}>
    <path d="M3 12a9 9 0 0 1 15.36-6.36L21 8" />
    <path d="M21 3v5h-5" />
    <path d="M21 12a9 9 0 0 1-15.36 6.36L3 16" />
    <path d="M8 16H3v5" />
  </svg>
)

export const CopyIcon = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...base} className={className}>
    <rect x="9" y="9" width="13" height="13" rx="2" />
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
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
