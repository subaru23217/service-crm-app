import { useState, useEffect } from 'react';

function App() {
  const [activeTab, setActiveTab] = useState('orders'); // orders | clients | reports
  const [orders, setOrders] = useState([]);
  const [employees, setEmployees] = useState([]);

  // Поиск и фильтры
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('Все');

  // Форма новой заявки
  const [form, setForm] = useState({
    client_name: '',
    phone: '',
    device: '',
    problem: '',
    employee_id: '',
    price: ''
  });

  const loadData = async () => {
    const [ordersRes, empRes] = await Promise.all([
      fetch('http://localhost/api/get_orders.php'),
      fetch('http://localhost/api/get_employees.php')
    ]);
    setOrders(await ordersRes.json());
    setEmployees(await empRes.json());
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAddOrder = async (e) => {
    e.preventDefault();
    const res = await fetch('http://localhost/api/add_order.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    });
    const result = await res.json();
    if (result.success) {
      setForm({ client_name: '', phone: '', device: '', problem: '', employee_id: '', price: '' });
      loadData();
    } else {
      alert('Ошибка: ' + result.error);
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    await fetch('http://localhost/api/update_status.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: orderId, status: newStatus })
    });
    loadData();
  };

  // Фильтрация заявок для поиска и статуса
  const filteredOrders = orders.filter((o) => {
    const matchesSearch =
      o.id.toString().includes(search) ||
      (o.client_name && o.client_name.toLowerCase().includes(search.toLowerCase())) ||
      (o.phone && o.phone.includes(search)) ||
      (o.device && o.device.toLowerCase().includes(search.toLowerCase()));

    const matchesStatus = statusFilter === 'Все' || o.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Данные для отчетов
  const completedOrders = orders.filter((o) => o.status === 'Выдано');
  const totalRevenue = completedOrders.reduce((sum, o) => sum + Number(o.price), 0);

  // Уникальный список клиентов из заявок
  const uniqueClients = Array.from(
    new Map(orders.map((o) => [o.phone, { name: o.client_name, phone: o.phone }])).values()
  );

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '20px', fontFamily: 'sans-serif' }}>
      {/* Навигация */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '25px', borderBottom: '1px solid #ccc', paddingBottom: '10px' }}>
        <button onClick={() => setActiveTab('orders')} style={{ fontWeight: activeTab === 'orders' ? 'bold' : 'normal' }}>
          📋 Заявки ({orders.length})
        </button>
        <button onClick={() => setActiveTab('clients')} style={{ fontWeight: activeTab === 'clients' ? 'bold' : 'normal' }}>
          👥 Клиенты ({uniqueClients.length})
        </button>
        <button onClick={() => setActiveTab('reports')} style={{ fontWeight: activeTab === 'reports' ? 'bold' : 'normal' }}>
          📊 Отчеты
        </button>
      </div>

      {/* ВКЛАДКА 1: ЗАЯВКИ */}
      {activeTab === 'orders' && (
        <>
          <h3>Новая заявка</h3>
          <form onSubmit={handleAddOrder} style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '25px' }}>
            <input placeholder="Имя клиента" value={form.client_name} onChange={(e) => setForm({ ...form, client_name: e.target.value })} required />
            <input placeholder="Телефон" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
            <input placeholder="Устройство" value={form.device} onChange={(e) => setForm({ ...form, device: e.target.value })} required />
            <input placeholder="Поломка" value={form.problem} onChange={(e) => setForm({ ...form, problem: e.target.value })} />
            <select value={form.employee_id} onChange={(e) => setForm({ ...form, employee_id: e.target.value })}>
              <option value="">-- Выберите мастера --</option>
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>{emp.name} ({emp.specialty})</option>
              ))}
            </select>
            <input type="number" placeholder="Цена (€)" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
            <button type="submit">Добавить заявку</button>
          </form>

          {/* Поиск и фильтр */}
          <div style={{ display: 'flex', gap: '10px', marginBottom: '15px' }}>
            <input
              style={{ flex: 1, padding: '8px' }}
              placeholder="🔍 Поиск по №, имени, телефону или устройству..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={{ padding: '8px' }}>
              <option value="Все">Все статусы</option>
              <option value="Новая">Новая</option>
              <option value="В работе">В работе</option>
              <option value="Ждет запчасть">Ждет запчасть</option>
              <option value="Готово">Готово</option>
              <option value="Выдано">Выдано</option>
            </select>
          </div>

          <table border="1" cellPadding="8" style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th>№</th>
                <th>Клиент</th>
                <th>Телефон</th>
                <th>Устройство</th>
                <th>Поломка</th>
                <th>Мастер</th>
                <th>Цена</th>
                <th>Статус</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map((order) => (
                <tr key={order.id}>
                  <td>{order.id}</td>
                  <td>{order.client_name}</td>
                  <td>{order.phone}</td>
                  <td>{order.device}</td>
                  <td>{order.problem}</td>
                  <td>{order.employee_name || 'Не назначен'}</td>
                  <td>{order.price} €</td>
                  <td>
                    <select value={order.status} onChange={(e) => handleStatusChange(order.id, e.target.value)}>
                      <option value="Новая">Новая</option>
                      <option value="В работе">В работе</option>
                      <option value="Ждет запчасть">Ждет запчасть</option>
                      <option value="Готово">Готово</option>
                      <option value="Выдано">Выдано</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      {/* ВКЛАДКА 2: КЛИЕНТЫ */}
      {activeTab === 'clients' && (
        <>
          <h3>База клиентов</h3>
          <table border="1" cellPadding="8" style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th>Имя клиента</th>
                <th>Телефон</th>
                <th>Всего обращений</th>
              </tr>
            </thead>
            <tbody>
              {uniqueClients.map((c, idx) => (
                <tr key={idx}>
                  <td>{c.name}</td>
                  <td>{c.phone}</td>
                  <td>{orders.filter((o) => o.phone === c.phone).length}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      {/* ВКЛАДКА 3: ОТЧЕТЫ */}
      {activeTab === 'reports' && (
        <>
          <h3>Сводный отчет</h3>
          <div style={{ display: 'flex', gap: '20px', marginBottom: '20px' }}>
            <div style={{ border: '1px solid #ccc', padding: '15px', borderRadius: '8px' }}>
              <div>Всего заявок</div>
              <h2>{orders.length}</h2>
            </div>
            <div style={{ border: '1px solid #ccc', padding: '15px', borderRadius: '8px' }}>
              <div>Выдано (закрыто)</div>
              <h2>{completedOrders.length}</h2>
            </div>
            <div style={{ border: '1px solid #ccc', padding: '15px', borderRadius: '8px' }}>
              <div>Общая выручка (по выданным)</div>
              <h2>{totalRevenue.toFixed(2)} €</h2>
            </div>
          </div>

          <h4>Выработка по мастерам (выданные заказы)</h4>
          <table border="1" cellPadding="8" style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th>Мастер</th>
                <th>Специализация</th>
                <th>Закрыто заказов</th>
                <th>Сумма выручки</th>
              </tr>
            </thead>
            <tbody>
              {employees.map((emp) => {
                const empOrders = completedOrders.filter((o) => Number(o.employee_id) === Number(emp.id));
                const empSum = empOrders.reduce((s, o) => s + Number(o.price), 0);
                return (
                  <tr key={emp.id}>
                    <td>{emp.name}</td>
                    <td>{emp.specialty}</td>
                    <td>{empOrders.length}</td>
                    <td>{empSum.toFixed(2)} €</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </>
      )}
    </div>
  );
}

export default App;
