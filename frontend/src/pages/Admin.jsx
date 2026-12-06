import { useEffect, useState, useCallback } from 'react';
import { Navigate } from 'react-router-dom';
import {
  Row, Col, Card, Table, Form, Badge, Spinner, Alert, InputGroup, Button,
} from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';
import { notifyCreditsUpdated } from '../utils/credits';

const PLAN_OPTIONS = ['free', 'pro'];
const STATUS_OPTIONS = ['active', 'suspended'];
const ROLE_OPTIONS = ['user', 'admin'];

function formatDate(value) {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('mk-MK');
}

function formatDateTime(value) {
  if (!value) return '—';
  return new Date(value).toLocaleString('mk-MK', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function countryLabel(row) {
  if (row.country_name && row.country_name !== row.country_code) {
    return `${row.country_name} (${row.country_code})`;
  }
  return row.country_code || '—';
}

export default function Admin() {
  const { user, setUser } = useAuth();
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [supportRequests, setSupportRequests] = useState([]);
  const [clientErrors, setClientErrors] = useState([]);
  const [meta, setMeta] = useState({});
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [savingId, setSavingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [closingSupportId, setClosingSupportId] = useState(null);
  const [drafts, setDrafts] = useState({});

  const loadData = useCallback(async (pageNum = 1, query = '') => {
    setLoading(true);
    setError('');
    try {
      const [statsRes, usersRes, supportRes, errorsRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/users', { params: { page: pageNum, search: query || undefined } }),
        api.get('/admin/support'),
        api.get('/admin/client-errors'),
      ]);
      setStats(statsRes.data);
      setUsers(usersRes.data.data);
      setSupportRequests(supportRes.data.data);
      setClientErrors(errorsRes.data.data || []);
      setMeta({
        currentPage: usersRes.data.current_page,
        lastPage: usersRes.data.last_page,
        total: usersRes.data.total,
      });
      const nextDrafts = {};
      usersRes.data.data.forEach((u) => {
        nextDrafts[u.id] = { plan: u.plan, status: u.status, role: u.role };
      });
      setDrafts(nextDrafts);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load admin data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user?.role === 'admin') {
      loadData(page, search);
    }
  }, [user, page, loadData]);

  if (user?.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  const handleDraftChange = (userId, field, value) => {
    setDrafts((prev) => ({
      ...prev,
      [userId]: { ...prev[userId], [field]: value },
    }));
  };

  const handleSave = async (targetUser) => {
    setSavingId(targetUser.id);
    setMessage('');
    setError('');
    try {
      const payload = drafts[targetUser.id];
      const res = await api.patch(`/admin/users/${targetUser.id}`, payload);
      setMessage(res.data.message);
      if (targetUser.id === user.id && res.data.user) {
        setUser(res.data.user);
        localStorage.setItem('user', JSON.stringify(res.data.user));
        notifyCreditsUpdated();
      }
      await loadData(meta.currentPage || 1, search);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update user.');
    } finally {
      setSavingId(null);
    }
  };

  const handleDelete = async (targetUser) => {
    if (targetUser.id === user.id) {
      setError('Не можеш да го избришеш својот акаунт.');
      return;
    }

    const confirmed = window.confirm(
      `Избриши го корисникот "${targetUser.name}" (${targetUser.email})?\n\nОва ќе ги избрише и неговите производи, генерации и store податоци.`,
    );
    if (!confirmed) return;

    setDeletingId(targetUser.id);
    setMessage('');
    setError('');
    try {
      const res = await api.delete(`/admin/users/${targetUser.id}`);
      setMessage(res.data.message || 'Корисникот е избришан.');
      await loadData(meta.currentPage || 1, search);
    } catch (err) {
      setError(err.response?.data?.message || 'Неуспешно бришење на корисник.');
    } finally {
      setDeletingId(null);
    }
  };

  const handleCloseSupport = async (requestId) => {
    setClosingSupportId(requestId);
    setError('');
    try {
      await api.patch(`/admin/support/${requestId}`, { status: 'closed' });
      setMessage('Support request marked as closed.');
      await loadData(meta.currentPage || 1, search);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update support request.');
    } finally {
      setClosingSupportId(null);
    }
  };

  const hasChanges = (targetUser) => {
    const draft = drafts[targetUser.id];
    if (!draft) return false;
    return draft.plan !== targetUser.plan
      || draft.status !== targetUser.status
      || draft.role !== targetUser.role;
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    loadData(1, search);
  };

  if (loading && !stats) {
    return (
      <div className="d-flex justify-content-center py-5">
        <Spinner animation="border" variant="primary" />
      </div>
    );
  }

  const visits = stats?.visits;

  return (
    <div>
      <div className="mb-4">
        <h3 className="mb-1">Admin Panel</h3>
        <p className="text-muted mb-0">Преглед на корисници, посетеност и support барања.</p>
      </div>

      {message && <Alert variant="success">{message}</Alert>}
      {error && <Alert variant="danger">{error}</Alert>}

      {stats && (
        <Row className="g-3 mb-4">
          {[
            ['Вкупно корисници', stats.total_users],
            ['Активни', stats.active_users],
            ['Pro корисници', stats.pro_users],
            ['Посети денес', visits?.today ?? 0],
            ['Посети недела', visits?.this_week ?? 0],
            ['Вкупно посети', visits?.total ?? 0],
            ['Производи', stats.total_products],
            ['AI генерации', stats.total_generations],
            ['Open Support', stats.open_support_requests],
            ['Client errors (24h)', stats.client_errors_open ?? 0],
            ['Client errors today', stats.client_errors_today ?? 0],
          ].map(([label, value]) => (
            <Col key={label} sm={6} lg={4} xl={3}>
              <Card className="border-0 shadow-sm h-100">
                <Card.Body className="py-3">
                  <small className="text-muted">{label}</small>
                  <h4 className="mb-0">{value}</h4>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      )}

      <Card className="border-0 shadow-sm mb-4">
        <Card.Header className="bg-white fw-semibold d-flex justify-content-between align-items-center">
          <span>Client error log</span>
          <Badge bg={clientErrors.length ? 'danger' : 'secondary'} className="fw-normal">
            {clientErrors.length} recent
          </Badge>
        </Card.Header>
        <Card.Body className="p-0">
          <div className="table-responsive">
            <Table hover className="mb-0 align-middle">
              <thead>
                <tr>
                  <th className="ps-3">Type</th>
                  <th>Message</th>
                  <th>Path</th>
                  <th className="text-end">Count</th>
                  <th className="text-end pe-3">Last seen</th>
                </tr>
              </thead>
              <tbody>
                {clientErrors.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center text-muted py-4">
                      No client errors logged yet.
                    </td>
                  </tr>
                ) : (
                  clientErrors.map((item) => (
                    <tr key={item.id}>
                      <td className="ps-3">
                        <Badge bg="warning" text="dark">{item.type}</Badge>
                      </td>
                      <td style={{ maxWidth: 360 }}>
                        <div className="text-truncate" title={item.message}>{item.message}</div>
                        {item.source && (
                          <small className="text-muted text-truncate d-block" title={item.source}>
                            {item.source}
                          </small>
                        )}
                      </td>
                      <td><code className="small">{item.path || '—'}</code></td>
                      <td className="text-end">{item.occurrences}</td>
                      <td className="text-end pe-3 small">{formatDateTime(item.last_seen_at || item.created_at)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </Table>
          </div>
        </Card.Body>
      </Card>

      {visits && (
        <Card className="border-0 shadow-sm mb-4">
          <Card.Header className="bg-white fw-semibold">
            Посетеност по држава
            {visits.unique_today > 0 && (
              <Badge bg="secondary" className="ms-2 fw-normal">
                {visits.unique_today} уникатни денес
              </Badge>
            )}
          </Card.Header>
          <Card.Body className="p-0">
            <div className="table-responsive">
              <Table hover className="mb-0 align-middle">
                <thead>
                  <tr>
                    <th className="ps-3">Држава</th>
                    <th className="text-end">Посети</th>
                    <th className="text-end pe-3">Уникатни</th>
                  </tr>
                </thead>
                <tbody>
                  {visits.by_country?.length === 0 && !visits.unknown_country ? (
                    <tr>
                      <td colSpan={3} className="text-center text-muted py-4">
                        Нема податоци за посети уште.
                      </td>
                    </tr>
                  ) : (
                    <>
                      {visits.by_country?.map((row) => (
                        <tr key={row.country_code}>
                          <td className="ps-3">{countryLabel(row)}</td>
                          <td className="text-end">{row.visits}</td>
                          <td className="text-end pe-3">{row.unique_visitors}</td>
                        </tr>
                      ))}
                      {visits.unknown_country > 0 && (
                        <tr>
                          <td className="ps-3 text-muted">Непозната држава</td>
                          <td className="text-end">{visits.unknown_country}</td>
                          <td className="text-end pe-3">—</td>
                        </tr>
                      )}
                    </>
                  )}
                </tbody>
              </Table>
            </div>
          </Card.Body>
        </Card>
      )}

      {supportRequests.length > 0 && (
        <Card className="border-0 shadow-sm mb-4">
          <Card.Header className="bg-white fw-semibold">Support барања</Card.Header>
          <Card.Body className="p-0">
            <div className="table-responsive">
              <Table hover className="mb-0 align-middle">
                <thead>
                  <tr>
                    <th className="ps-3">Корисник</th>
                    <th>Тема</th>
                    <th>Порака</th>
                    <th>Датум</th>
                    <th>Статус</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {supportRequests.map((req) => (
                    <tr key={req.id}>
                      <td className="ps-3">
                        <div className="fw-semibold">{req.user?.name}</div>
                        <small className="text-muted">{req.user?.email}</small>
                      </td>
                      <td>{req.subject}</td>
                      <td style={{ maxWidth: 280 }}>
                        <small className="text-muted">{req.message}</small>
                      </td>
                      <td><small>{formatDateTime(req.created_at)}</small></td>
                      <td>
                        <Badge bg={req.status === 'open' ? 'warning' : 'secondary'}>
                          {req.status}
                        </Badge>
                      </td>
                      <td>
                        {req.status === 'open' && (
                          <Button
                            size="sm"
                            variant="outline-secondary"
                            disabled={closingSupportId === req.id}
                            onClick={() => handleCloseSupport(req.id)}
                          >
                            {closingSupportId === req.id ? '...' : 'Затвори'}
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          </Card.Body>
        </Card>
      )}

      <Card className="border-0 shadow-sm">
        <Card.Header className="bg-white d-flex flex-wrap justify-content-between align-items-center gap-2">
          <span className="fw-semibold">Корисници ({meta.total ?? 0})</span>
          <Form onSubmit={handleSearch} className="d-flex gap-2" style={{ minWidth: 280 }}>
            <Form.Control
              size="sm"
              placeholder="Пребарај по име или email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <Button type="submit" size="sm" variant="outline-primary">Барај</Button>
          </Form>
        </Card.Header>
        <Card.Body className="p-0">
          <div className="table-responsive">
            <Table hover className="mb-0 align-middle">
              <thead>
                <tr>
                  <th className="ps-3">Корисник</th>
                  <th>План</th>
                  <th>Статус</th>
                  <th>Улога</th>
                  <th>Производи</th>
                  <th>AI</th>
                  <th>Последен login</th>
                  <th>Регистрација</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {users.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="text-center text-muted py-4">Нема корисници.</td>
                  </tr>
                ) : users.map((u) => (
                  <tr key={u.id}>
                    <td className="ps-3">
                      <div className="fw-semibold">{u.name}</div>
                      <small className="text-muted">{u.email}</small>
                      {u.id === user.id && <Badge bg="info" className="ms-1">ти</Badge>}
                    </td>
                    <td>
                      <Form.Select
                        size="sm"
                        value={drafts[u.id]?.plan ?? u.plan}
                        onChange={(e) => handleDraftChange(u.id, 'plan', e.target.value)}
                      >
                        {PLAN_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))}
                      </Form.Select>
                    </td>
                    <td>
                      <Form.Select
                        size="sm"
                        value={drafts[u.id]?.status ?? u.status}
                        onChange={(e) => handleDraftChange(u.id, 'status', e.target.value)}
                        disabled={u.id === user.id}
                      >
                        {STATUS_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))}
                      </Form.Select>
                    </td>
                    <td>
                      <Form.Select
                        size="sm"
                        value={drafts[u.id]?.role ?? u.role}
                        onChange={(e) => handleDraftChange(u.id, 'role', e.target.value)}
                        disabled={u.id === user.id}
                      >
                        {ROLE_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))}
                      </Form.Select>
                    </td>
                    <td>{u.products_count}</td>
                    <td>{u.generation_histories_count}</td>
                    <td><small>{formatDateTime(u.last_login_at)}</small></td>
                    <td><small>{formatDate(u.created_at)}</small></td>
                    <td>
                      <div className="d-flex gap-2 justify-content-end pe-2">
                        <Button
                          size="sm"
                          variant="primary"
                          disabled={!hasChanges(u) || savingId === u.id || deletingId === u.id}
                          onClick={() => handleSave(u)}
                        >
                          {savingId === u.id ? '...' : 'Зачувај'}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline-danger"
                          disabled={u.id === user.id || deletingId === u.id || savingId === u.id}
                          title={u.id === user.id ? 'Не можеш да се избришеш себеси' : 'Избриши корисник'}
                          onClick={() => handleDelete(u)}
                        >
                          {deletingId === u.id ? '...' : 'Избриши'}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
        </Card.Body>
        {meta.lastPage > 1 && (
          <Card.Footer className="bg-white d-flex justify-content-between align-items-center">
            <small className="text-muted">Страна {meta.currentPage} од {meta.lastPage}</small>
            <InputGroup size="sm" style={{ width: 'auto' }}>
              <Button
                variant="outline-secondary"
                disabled={meta.currentPage <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                ←
              </Button>
              <Button
                variant="outline-secondary"
                disabled={meta.currentPage >= meta.lastPage}
                onClick={() => setPage((p) => p + 1)}
              >
                →
              </Button>
            </InputGroup>
          </Card.Footer>
        )}
      </Card>
    </div>
  );
}
