import { X } from 'lucide-react'

interface Props {
  src: string
  onClose: () => void
}

export default function ImagePreviewModal({ src, onClose }: Props) {
  return (
    <div
      className="fixed inset-0 bg-black/80 flex items-center justify-center z-50"
      onClick={onClose}
    >
      <button
        className="absolute top-4 right-4 text-white hover:text-gray-300"
        onClick={onClose}
      >
        <X size={32} />
      </button>
      <img
        src={src}
        className="max-w-[90vw] max-h-[90vh] rounded-lg object-contain"
        onClick={e => e.stopPropagation()}
      />
    </div>
  )
}
