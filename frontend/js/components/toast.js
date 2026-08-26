/**
 * Toast Notification System
 */

export function showToast(message, type = 'success', duration = 3500) {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast-animate flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg text-sm font-medium border transition-all duration-300 pointer-events-auto max-w-md ${
    type === 'success'
      ? 'bg-violet-950/95 text-white border-violet-700/60 shadow-violet-950/30'
      : type === 'error'
      ? 'bg-rose-900/90 text-white border-rose-700 shadow-rose-900/20'
      : 'bg-slate-900/90 text-white border-slate-700 shadow-slate-900/20'
  }`;

  const icon = type === 'success'
    ? '<i data-lucide="check-circle" class="w-5 h-5 text-violet-400 shrink-0"></i>'
    : type === 'error'
    ? '<i data-lucide="alert-circle" class="w-5 h-5 text-rose-400 shrink-0"></i>'
    : '<i data-lucide="info" class="w-5 h-5 text-sky-400 shrink-0"></i>';

  toast.innerHTML = `
    ${icon}
    <span class="flex-1 leading-snug">${message}</span>
    <button class="text-slate-400 hover:text-white transition-colors" onclick="this.parentElement.remove()">
      <i data-lucide="x" class="w-4 h-4"></i>
    </button>
  `;

  container.appendChild(toast);
  if (window.lucide) window.lucide.createIcons({ root: toast });

  setTimeout(() => {
    toast.classList.add('opacity-0', 'translate-y-2');
    setTimeout(() => toast.remove(), 300);
  }, duration);
}
