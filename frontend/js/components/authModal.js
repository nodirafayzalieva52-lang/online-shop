/**
 * Auth Modal Component (Login & Registration with Role Selection)
 */

import { state } from '../state.js';
import { showToast } from './toast.js';

export function renderAuthModal() {
  const container = document.getElementById('auth-modal-container');
  if (!container) return;

  container.innerHTML = `
    <div id="auth-modal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm hidden transition-all duration-300">
      <div class="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden fade-in">
        
        <!-- Header -->
        <div class="p-6 pb-4 border-b border-slate-100 flex items-center justify-between">
          <div class="flex items-center gap-2.5">
            <div class="w-9 h-9 rounded-xl bg-gradient-to-tr from-violet-700 to-purple-600 flex items-center justify-center text-white font-bold text-lg shadow-sm">
              N
            </div>
            <div>
              <h3 class="text-lg font-bold text-slate-900">NEXO<span class="text-violet-600">.Shop</span></h3>
              <p class="text-xs text-slate-500">Вход в личный кабинет</p>
            </div>
          </div>
          <button id="close-auth-modal" class="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-200 transition-colors">
            <i data-lucide="x" class="w-4 h-4"></i>
          </button>
        </div>

        <!-- Tab Selector -->
        <div class="px-6 pt-4">
          <div class="flex p-1 bg-slate-100 rounded-xl text-sm font-semibold">
            <button id="auth-tab-login" class="flex-1 py-2 rounded-lg transition-all duration-200 bg-white text-violet-700 shadow-sm">
              Войти
            </button>
            <button id="auth-tab-register" class="flex-1 py-2 rounded-lg transition-all duration-200 text-slate-600 hover:text-slate-900">
              Регистрация
            </button>
          </div>
        </div>

        <!-- Form Area -->
        <form id="auth-form" class="p-6 space-y-4">
          <div id="auth-error" class="hidden p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium"></div>

          <!-- Email Field -->
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1.5">Электронная почта</label>
            <div class="relative">
              <input 
                type="email" 
                id="auth-email" 
                required 
                placeholder="example@mail.com" 
                class="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all"
              />
              <i data-lucide="mail" class="w-4 h-4 text-slate-400 absolute right-3.5 top-3"></i>
            </div>
          </div>

          <!-- Password Field -->
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1.5">Пароль</label>
            <div class="relative">
              <input 
                type="password" 
                id="auth-password" 
                required 
                minlength="6" 
                placeholder="Минимум 6 символов" 
                class="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all"
              />
              <button type="button" id="toggle-password" class="absolute right-3.5 top-3 text-slate-400 hover:text-slate-600">
                <i data-lucide="eye" class="w-4 h-4"></i>
              </button>
            </div>
          </div>

          <!-- Role Selection (Registration only) -->
          <div id="role-selection-group" class="hidden pt-1">
            <label class="block text-xs font-semibold text-slate-700 mb-2">Выберите тип аккаунта</label>
            <div class="grid grid-cols-2 gap-3">
              <label class="cursor-pointer border-2 border-violet-500 bg-violet-50/50 rounded-xl p-3 flex flex-col items-center text-center transition-all role-option" data-role="customer">
                <input type="radio" name="auth-role" value="customer" checked class="hidden" />
                <div class="w-8 h-8 rounded-full bg-violet-100 text-violet-700 flex items-center justify-center mb-1.5">
                  <i data-lucide="shopping-bag" class="w-4 h-4"></i>
                </div>
                <span class="text-xs font-bold text-slate-900">Покупатель</span>
                <span class="text-[10px] text-slate-500 mt-0.5">Покупки в магазинах</span>
              </label>

              <label class="cursor-pointer border-2 border-slate-200 hover:border-slate-300 rounded-xl p-3 flex flex-col items-center text-center transition-all role-option" data-role="seller">
                <input type="radio" name="auth-role" value="seller" class="hidden" />
                <div class="w-8 h-8 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center mb-1.5">
                  <i data-lucide="store" class="w-4 h-4"></i>
                </div>
                <span class="text-xs font-bold text-slate-900">Продавец</span>
                <span class="text-[10px] text-slate-500 mt-0.5">Свой магазин и товары</span>
              </label>
            </div>
          </div>

          <!-- Submit Button -->
          <button 
            type="submit" 
            id="auth-submit-btn" 
            class="w-full py-3 px-4 rounded-xl bg-violet-600 hover:bg-violet-700 active:bg-violet-800 text-white font-bold text-sm shadow-lg shadow-violet-600/25 transition-all flex items-center justify-center gap-2 mt-4"
          >
            <span>Войти в аккаунт</span>
            <i data-lucide="arrow-right" class="w-4 h-4"></i>
          </button>
        </form>

        <!-- Footer terms -->
        <div class="px-6 py-4 bg-slate-50 border-t border-slate-100 text-center">
          <p class="text-[11px] text-slate-500">
            Входя в аккаунт, вы соглашаетесь с условиями сервиса и политикой конфиденциальности.
          </p>
        </div>

      </div>
    </div>
  `;

  initAuthModalEvents();
  if (window.lucide) window.lucide.createIcons({ root: container });
}

function initAuthModalEvents() {
  const modal = document.getElementById('auth-modal');
  const closeBtn = document.getElementById('close-auth-modal');
  const tabLogin = document.getElementById('auth-tab-login');
  const tabRegister = document.getElementById('auth-tab-register');
  const roleGroup = document.getElementById('role-selection-group');
  const submitBtn = document.getElementById('auth-submit-btn');
  const authForm = document.getElementById('auth-form');
  const errorBox = document.getElementById('auth-error');
  const togglePassBtn = document.getElementById('toggle-password');
  const passInput = document.getElementById('auth-password');

  let mode = 'login'; // 'login' | 'register'

  function setMode(newMode) {
    mode = newMode;
    errorBox.classList.add('hidden');
    if (mode === 'login') {
      tabLogin.className = 'flex-1 py-2 rounded-lg transition-all duration-200 bg-white text-violet-700 shadow-sm';
      tabRegister.className = 'flex-1 py-2 rounded-lg transition-all duration-200 text-slate-600 hover:text-slate-900';
      roleGroup.classList.add('hidden');
      submitBtn.querySelector('span').textContent = 'Войти в аккаунт';
    } else {
      tabRegister.className = 'flex-1 py-2 rounded-lg transition-all duration-200 bg-white text-violet-700 shadow-sm';
      tabLogin.className = 'flex-1 py-2 rounded-lg transition-all duration-200 text-slate-600 hover:text-slate-900';
      roleGroup.classList.remove('hidden');
      submitBtn.querySelector('span').textContent = 'Зарегистрироваться';
    }
  }

  tabLogin?.addEventListener('click', () => setMode('login'));
  tabRegister?.addEventListener('click', () => setMode('register'));

  // Role radio toggle styling
  const roleOptions = document.querySelectorAll('.role-option');
  roleOptions.forEach(opt => {
    opt.addEventListener('click', () => {
      roleOptions.forEach(o => {
        o.classList.remove('border-violet-500', 'bg-violet-50/50');
        o.classList.add('border-slate-200');
        const iconDiv = o.querySelector('.rounded-full');
        iconDiv.classList.remove('bg-violet-100', 'text-violet-700');
        iconDiv.classList.add('bg-slate-100', 'text-slate-600');
      });

      opt.classList.remove('border-slate-200');
      opt.classList.add('border-violet-500', 'bg-violet-50/50');
      const curIcon = opt.querySelector('.rounded-full');
      curIcon.classList.remove('bg-slate-100', 'text-slate-600');
      curIcon.classList.add('bg-violet-100', 'text-violet-700');
      opt.querySelector('input[type="radio"]').checked = true;
    });
  });

  // Password visibility
  togglePassBtn?.addEventListener('click', () => {
    const isPass = passInput.type === 'password';
    passInput.type = isPass ? 'text' : 'password';
    togglePassBtn.innerHTML = isPass 
      ? '<i data-lucide="eye-off" class="w-4 h-4"></i>' 
      : '<i data-lucide="eye" class="w-4 h-4"></i>';
    if (window.lucide) window.lucide.createIcons({ root: togglePassBtn });
  });

  // Close modal
  closeBtn?.addEventListener('click', () => state.closeModal());
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) state.closeModal();
  });

  // Form submit
  authForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    errorBox.classList.add('hidden');
    submitBtn.disabled = true;
    submitBtn.classList.add('opacity-75');
    const originalText = submitBtn.querySelector('span').textContent;
    submitBtn.querySelector('span').textContent = 'Загрузка...';

    const email = document.getElementById('auth-email').value.trim();
    const password = passInput.value;
    const selectedRole = document.querySelector('input[name="auth-role"]:checked')?.value || 'customer';

    try {
      if (mode === 'login') {
        await state.login(email, password);
        showToast('Добро пожаловать в NEXO.Shop!', 'success');
        state.closeModal();
      } else {
        const asSeller = selectedRole === 'seller';
        await state.register(email, password, asSeller);
        showToast('Регистрация успешно завершена!', 'success');
        state.closeModal();

        if (asSeller) {
          // Open store creation modal for new sellers
          setTimeout(() => {
            state.setModal('createStore');
          }, 300);
        }
      }
    } catch (err) {
      errorBox.textContent = err.message || 'Ошибка авторизации. Проверьте данные.';
      errorBox.classList.remove('hidden');
    } finally {
      submitBtn.disabled = false;
      submitBtn.classList.remove('opacity-75');
      submitBtn.querySelector('span').textContent = originalText;
    }
  });

  // Listen to state modal change
  state.subscribe('modal_changed', ({ modal: activeModal }) => {
    if (activeModal === 'auth') {
      modal?.classList.remove('hidden');
    } else {
      modal?.classList.add('hidden');
    }
  });
}
