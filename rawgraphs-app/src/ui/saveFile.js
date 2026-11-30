// Asking where to save a file. Browsers that can (Chrome, Edge) open their "save as" dialog, which
// remembers the last folder chosen under the same id; the others download straight to the
// downloads folder.

const FOLDER_ID = 'biochartist' // projects and exports share the remembered folder

function download(blob, name) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/**
 * Opens the save dialog (it must be called from a click) and gives back where to write.
 * @returns {Promise<{write: function(Blob): Promise<void>}|null>} null when the person cancelled
 */
export async function askFile({ name, ext, mime, description }) {
  if (typeof window.showSaveFilePicker !== 'function') {
    return { write: async (blob) => download(blob, name) }
  }
  try {
    const handle = await window.showSaveFilePicker({
      id: FOLDER_ID,
      suggestedName: name,
      types: [{ description, accept: { [mime]: [ext] } }],
    })
    return {
      write: async (blob) => {
        const w = await handle.createWritable()
        await w.write(blob)
        await w.close()
      },
    }
  } catch (e) {
    if (e && e.name === 'AbortError') return null
    // the dialog is not allowed here (a frame, no permission): fall back to a plain download
    return { write: async (blob) => download(blob, name) }
  }
}
