// src/index.ts
var clientScript = String.raw`
const pollIntervalMs = 50
const timeoutMs = 10_000
const patchedKey = '__VITE_PLUGIN_VUE_INSPECTOR_COPY_PATCHED__'
const startedAt = Date.now()

function getInspector() {
  return window.__VUE_INSPECTOR__
}

function normalizePart(value) {
  if (value === undefined || value === null || value === '') {
    return undefined
  }

  return String(value)
}

function formatLocation(file, line, column) {
  const normalizedFile = normalizePart(file)

  if (!normalizedFile) {
    return undefined
  }

  const parts = [normalizedFile]
  const normalizedLine = normalizePart(line)
  const normalizedColumn = normalizePart(column)

  if (normalizedLine) {
    parts.push(normalizedLine)
  }

  if (normalizedColumn) {
    parts.push(normalizedColumn)
  }

  return parts.join(':')
}

function resolveFromUrl(value) {
  if (!(value instanceof URL)) {
    return undefined
  }

  const file = value.searchParams.get('file')
  const line = value.searchParams.get('line')
  const column = value.searchParams.get('column')

  return formatLocation(file, line, column)
}

function resolveSourceLocation(args) {
  const urlLocation = resolveFromUrl(args[0])

  if (urlLocation) {
    return urlLocation
  }

  return formatLocation(args[1], args[2], args[3])
}

function copyWithExecCommand(text) {
  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.setAttribute('readonly', '')
  textarea.style.position = 'fixed'
  textarea.style.top = '-9999px'
  textarea.style.left = '-9999px'

  document.body.appendChild(textarea)
  textarea.select()

  try {
    return document.execCommand('copy')
  } finally {
    document.body.removeChild(textarea)
  }
}

async function copyText(text) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text)
      return
    } catch (error) {
      console.warn('[vue-inspector-copy] Clipboard API failed, trying execCommand fallback.', error)
    }
  }

  if (!copyWithExecCommand(text)) {
    throw new Error('document.execCommand("copy") returned false')
  }
}

function patchInspector(inspector) {
  if (!inspector || inspector[patchedKey]) {
    return Boolean(inspector?.[patchedKey])
  }

  if (typeof inspector.openInEditor !== 'function') {
    return false
  }

  Object.defineProperty(inspector, patchedKey, {
    value: true,
    configurable: false,
    enumerable: false,
    writable: false,
  })

  inspector.openInEditor = async function openInEditorCopy(...args) {
    const sourceLocation = resolveSourceLocation(args)

    if (!sourceLocation) {
      console.warn('[vue-inspector-copy] Failed to resolve source location from openInEditor arguments.', args)
      return
    }

    try {
      await copyText(sourceLocation)
      console.info('[vue-inspector-copy] Copied source location:', sourceLocation)

      if (inspector.enabled === true) {
        inspector.disable?.()
      }
    } catch (error) {
      console.warn('[vue-inspector-copy] Failed to copy source location:', sourceLocation, error)
    }
  }

  return true
}

function waitAndPatch() {
  if (patchInspector(getInspector())) {
    return
  }

  if (Date.now() - startedAt >= timeoutMs) {
    return
  }

  window.setTimeout(waitAndPatch, pollIntervalMs)
}

waitAndPatch()
`;
function vueInspectorCopy() {
  return {
    name: "vite-plugin-vue-inspector-copy",
    apply: "serve",
    transformIndexHtml() {
      return [
        {
          tag: "script",
          attrs: {
            type: "module"
          },
          children: clientScript,
          injectTo: "head"
        }
      ];
    }
  };
}
var index_default = vueInspectorCopy;
export {
  index_default as default,
  vueInspectorCopy
};
