/**
 * Store Creation Modal Component
 */

import { state } from '../state.js';
import { api } from '../api.js';
import { showToast } from './toast.js';

export function renderStoreModal() {
  const container = document.getElementById('store-modal-container');
  if (!container) return;

  container.innerHTML = `
    <div id="store-creation-modal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm hidden transition-all">
      <div class="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-100 p-6 fade-in">
        
        <div class="flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
          <div class="flex items-center gap-2.5">
            <div class="w-9 h-9 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center">
              <i data-lucide="store" class="w-5 h-5"></i>
            </div>
            <div>
              <h4 class="text-base font-bold text-slate-900">Открыть магазин</h4>
              <p class="text-xs text-slate-500">Начните продажи в NEXO.Shop</p>
            </div>
          </div>
          <button id="close-store-modal-btn" class="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-200">
            <i data-lucide="x" class="w-4 h-4"></i>
          </button>
        </div>

        <form id="store-modal-form" class="space-y-4">
          <div id="store-modal-error" class="hidden p-3 rounded-xl bg-rose-50 text-rose-700 text-xs font-medium"></div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Название магазина *</label>
            <input 
              type="text" 
              id="store-modal-name" 
              required 
              placeholder="Например: NEXO Tech Store" 
              class="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500"
            />
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Описание магазина</label>
            <textarea 
              id="store-modal-desc" 
              rows="3" 
              placeholder="Опишите ваши товары, специализацию и условия..." 
              class="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500"
            ></textarea>
          </div>

          <button 
            type="submit" 
            id="store-modal-submit-btn" 
            class="w-full py-3 px-4 rounded-xl bg-violet-600 hover:bg-violet-700 active:bg-violet-800 text-white font-bold text-sm shadow-md shadow-violet-600/25 flex items-center justify-center gap-2"
          >
            <i data-lucide="check" class="w-4 h-4"></i>
            <span>Создать витрину</span>
          </button>
        </form>

      </div>
    </div>
  `;

  initStoreModalEvents();
  if (window.lucide) window.lucide.createIcons({ root: container });
}

function initStoreModalEvents() {
  const modal = document.getElementById('store-creation-modal');
  const closeBtn = document.getElementById('close-store-modal-btn');
  const form = document.getElementById('store-modal-form');
  const errorBox = document.getElementById('store-modal-error');
  const submitBtn = document.getElementById('store-modal-submit-btn');

  closeBtn?.addEventListener('click', () => state.closeModal());

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    errorBox.classList.add('hidden');

    const name = document.getElementById('store-modal-name').value.trim();
    const desc = document.getElementById('store-modal-desc').value.trim();

    submitBtn.disabled = true;

    try {
      await api.createStore(name, desc);
      showToast('🎉 Поздравляем! Ваш магазин успешно создан!', 'success');
      state.closeModal();
      await state.initAuth();
      state.setView('seller');
    } catch (err) {
      errorBox.textContent = err.message || 'Ошибка создания магазина';
      errorBox.classList.remove('hidden');
    } finally {
      submitBtn.disabled = false;
    }
  });

  state.subscribe('modal_changed', ({ modal: activeModal }) => {
    if (activeModal === 'createStore') {
      modal?.classList.remove('hidden');
    } else {
      modal?.classList.add('hidden');
    }
  });
}
