/**
 * Customer Orders & History Component
 */

import { state } from '../state.js';
import { api } from '../api.js';
import { showToast } from './toast.js';

export async function renderCustomerOrders() {
  const container = document.getElementById('orders-view');
  if (!container) return;

  const isAuth = state.isAuthenticated;
  const isSeller = state.isSeller;

  if (!isAuth) {
    container.innerHTML = `
      <div class="py-16 px-4 text-center bg-white rounded-3xl border border-slate-200">
        <div class="w-16 h-16 rounded-full bg-violet-50 text-violet-600 flex items-center justify-center mx-auto mb-4">
          <i data-lucide="lock" class="w-8 h-8"></i>
        </div>
        <h3 class="text-xl font-bold text-slate-900 mb-2">Требуется авторизация</h3>
        <p class="text-xs text-slate-500 max-w-sm mx-auto mb-6">
          Войдите в аккаунт, чтобы просмотреть историю ваших заказов и статус доставки.
        </p>
        <button id="orders-login-btn" class="px-6 py-3 rounded-xl bg-violet-600 text-white font-bold text-sm hover:bg-violet-700 shadow-md shadow-violet-600/20">
          Войти в аккаунт
        </button>
      </div>
    `;
    document.getElementById('orders-login-btn')?.addEventListener('click', () => state.setModal('auth'));
    if (window.lucide) window.lucide.createIcons({ root: container });
    return;
  }

  container.innerHTML = `
    <div class="space-y-6">
      <div class="flex items-center justify-between">
        <div>
          <h2 class="text-2xl font-extrabold text-slate-900">Мои заказы</h2>
          <p class="text-xs text-slate-500">Отслеживайте статусы покупок и историю доставки</p>
        </div>
        <button id="refresh-orders-btn" class="px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 flex items-center gap-1.5 shadow-sm">
          <i data-lucide="rotate-cw" class="w-3.5 h-3.5"></i>
          <span>Обновить</span>
        </button>
      </div>

      <div id="orders-list-content">
        <div class="text-center py-12 text-slate-400 text-xs">Загрузка заказов...</div>
      </div>
    </div>
  `;

  if (window.lucide) window.lucide.createIcons({ root: container });

  async function loadOrders() {
    const listContent = document.getElementById('orders-list-content');
    if (!listContent) return;

    try {
      const orders = await api.getUserOrders();
      if (!orders || orders.length === 0) {
        listContent.innerHTML = `
          <div class="py-16 px-4 text-center bg-white rounded-3xl border border-slate-200/80">
            <div class="w-16 h-16 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-4">
              <i data-lucide="package-search" class="w-8 h-8"></i>
            </div>
            <h4 class="text-base font-bold text-slate-900 mb-1">У вас пока нет заказов</h4>
            <p class="text-xs text-slate-500 max-w-xs mx-auto mb-6">
              Все оформленные вами заказы будут отображаться на этой странице.
            </p>
            <button id="orders-go-shop-btn" class="px-5 py-2.5 rounded-xl bg-violet-600 text-white font-bold text-xs hover:bg-violet-700 shadow-md shadow-violet-600/20">
              Перейти к покупкам
            </button>
          </div>
        `;
        document.getElementById('orders-go-shop-btn')?.addEventListener('click', () => state.setView('catalog'));
        if (window.lucide) window.lucide.createIcons({ root: listContent });
        return;
      }

      // Sort newest first
      orders.sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));

      listContent.innerHTML = `
        <div class="space-y-4">
          ${orders.map(order => {
            const statusConfig = getStatusConfig(order.status);
            const dateStr = order.created_at ? new Date(order.created_at).toLocaleString('ru-RU', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            }) : 'Недавно';

            return `
              <div class="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 shadow-sm hover:shadow-md transition-shadow">
                
                <!-- Order Header -->
                <div class="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
                  <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-2xl bg-slate-100 text-slate-700 flex items-center justify-center font-bold text-xs">
                      #${order.id}
                    </div>
                    <div>
                      <div class="text-xs font-bold text-slate-900">Заказ от ${dateStr}</div>
                      <div class="text-[11px] text-slate-400">ID магазина: #${order.store_id}</div>
                    </div>
                  </div>

                  <div class="flex items-center gap-3">
                    <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${statusConfig.badgeClass}">
                      <i data-lucide="${statusConfig.icon}" class="w-3.5 h-3.5"></i>
                      <span>${statusConfig.label}</span>
                    </span>

                    ${isSeller ? `
                      <select class="order-status-select px-2.5 py-1 rounded-xl border border-slate-200 text-xs font-semibold bg-slate-50 text-slate-700" data-id="${order.id}">
                        <option value="pending" ${order.status === 'pending' ? 'selected' : ''}>В обработке</option>
                        <option value="paid" ${order.status === 'paid' ? 'selected' : ''}>Оплачен</option>
                        <option value="shipped" ${order.status === 'shipped' ? 'selected' : ''}>В пути</option>
                        <option value="delivered" ${order.status === 'delivered' ? 'selected' : ''}>Доставлен</option>
                        <option value="cancelled" ${order.status === 'cancelled' ? 'selected' : ''}>Отменен</option>
                      </select>
                    ` : ''}
                  </div>
                </div>

                <!-- Order Items -->
                <div class="py-3 divide-y divide-slate-50">
                  ${(order.items || []).map(item => `
                    <div class="py-2.5 flex items-center justify-between text-xs">
                      <div class="flex items-center gap-2">
                        <span class="w-6 h-6 rounded-lg bg-violet-50 text-violet-700 flex items-center justify-center font-bold text-[11px] border border-violet-100">
                          ${item.quantity}x
                        </span>
                        <span class="font-bold text-slate-800">Товар #${item.product_id}</span>
                      </div>
                      <div class="font-black text-slate-900">
                        ${(item.price * item.quantity).toLocaleString()} сом
                      </div>
                    </div>
                  `).join('')}
                </div>

                <!-- Order Total -->
                <div class="pt-3 border-t border-slate-100 flex items-center justify-between text-sm">
                  <span class="text-xs font-semibold text-slate-500">Итоговая сумма заказа:</span>
                  <div class="flex items-baseline gap-1">
                    <span class="text-lg font-black text-violet-600">${order.total_price.toLocaleString()}</span>
                    <span class="text-xs font-bold text-slate-500">сом</span>
                  </div>
                </div>

              </div>
            `;
          }).join('')}
        </div>
      `;

      // Status change handler for sellers/admins
      document.querySelectorAll('.order-status-select').forEach(select => {
        select.addEventListener('change', async (e) => {
          const orderId = Number(select.dataset.id);
          const newStatus = e.target.value;
          try {
            await api.updateOrderStatus(orderId, newStatus);
            showToast(`Статус заказа #${orderId} изменен на «${getStatusConfig(newStatus).label}»`, 'success');
            await loadOrders();
          } catch (err) {
            showToast(err.message || 'Ошибка изменения статуса', 'error');
          }
        });
      });

      if (window.lucide) window.lucide.createIcons({ root: listContent });
    } catch (err) {
      listContent.innerHTML = `
        <div class="p-6 bg-rose-50 text-rose-700 rounded-2xl text-xs font-medium text-center">
          ${err.message || 'Не удалось загрузить историю заказов.'}
        </div>
      `;
    }
  }

  document.getElementById('refresh-orders-btn')?.addEventListener('click', loadOrders);
  await loadOrders();
}

function getStatusConfig(status) {
  switch (status) {
    case 'paid':
      return { label: 'Оплачен', icon: 'check-circle-2', badgeClass: 'bg-emerald-50 text-emerald-700 border border-emerald-200' };
    case 'shipped':
      return { label: 'В пути', icon: 'truck', badgeClass: 'bg-sky-50 text-sky-700 border border-sky-200' };
    case 'delivered':
      return { label: 'Доставлен', icon: 'package-check', badgeClass: 'bg-teal-50 text-teal-700 border border-teal-200' };
    case 'cancelled':
      return { label: 'Отменен', icon: 'x-circle', badgeClass: 'bg-rose-50 text-rose-700 border border-rose-200' };
    default:
      return { label: 'В обработке', icon: 'clock', badgeClass: 'bg-amber-50 text-amber-700 border border-amber-200' };
  }
}
