import { useCallback } from 'react'
import { Upload } from 'lucide-react'
import clsx from 'clsx'

interface Props {
  onFiles: (files: File[]) => void
  multiple?: boolean
  label?: string
}

export default function ImageDropzone({ onFiles, multiple = false, label = '拖曳或點擊上傳圖片' }: Props) {
  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    const files = Array.from(e.dataTransfer.files).filter(f => f.type.startsWith('image/'))
    if (files.length) onFiles(files)
  }, [onFiles])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    if (files.length) onFiles(files)
    e.target.value = ''
  }

  return (
    <label
      className={clsx(
        'flex flex-col items-center justify-center gap-2 w-full min-h-[120px]',
        'border-2 border-dashed border-gray-300 rounded-xl cursor-pointer',
        'bg-gray-50 hover:bg-gray-100 transition-colors text-gray-500'
      )}
      onDrop={handleDrop}
      onDragOver={e => e.preventDefault()}
    >
      <Upload size={24} />
      <span className="text-sm">{label}</span>
      <span className="text-xs text-gray-400">JPG、PNG、WebP</span>
      <input
        type="file"
        accept="image/*"
        multiple={multiple}
        className="hidden"
        onChange={handleChange}
      />
    </label>
  )
}
