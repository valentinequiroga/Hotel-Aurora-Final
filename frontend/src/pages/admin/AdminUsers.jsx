import { useMemo, useState } from "react";
import { toast } from "react-toastify";
import { useAuth } from "../../context/AuthContext";
import { useData } from "../../context/DataContext";
import { ROLES, ROLE_LABELS } from "../../data/constants";
import { formatDate } from "../../utils/dates";
import PageHeader from "../../components/ui/PageHeader";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import Modal from "../../components/ui/Modal";
import AdminForm from "../../components/admin/AdminForm";

export default function AdminUsers() {
  const { user: me, users, createAdmin, deleteUser, countActiveReservations } = useAuth();
  const { getReservationsByUser } = useData();

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("todos");
  const [toDelete, setToDelete] = useState(null);
  const [creating, setCreating] = useState(false); // ¿está abierto el modal de nuevo admin?

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return users
      .filter((u) => roleFilter === "todos" || u.role === roleFilter)
      .filter((u) => !term || u.name.toLowerCase().includes(term) || u.email.includes(term))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [users, search, roleFilter]);

  const totals = {
    all: users.length,
    admins: users.filter((u) => u.role === ROLES.ADMIN).length,
    guests: users.filter((u) => u.role === ROLES.GUEST).length,
  };

  // AdminForm muestra el error si result.ok es false; si sale bien, cerramos el modal
  const handleCreateAdmin = async (datos) => {
    const result = await createAdmin(datos);
    if (result.ok) {
      toast.success(`Se creó la cuenta de recepción de ${result.data.name}.`);
      setCreating(false);
    }
    return result;
  };

  const handleDelete = async () => {
    const result = await deleteUser(toDelete.id);
    if (result.ok) toast.success(`Se eliminó la cuenta de ${toDelete.name}.`);
    else toast.error(result.error);
    setToDelete(null);
  };

  return (
    <>
      <PageHeader
        title="Usuarios"
        subtitle={`${totals.all} cuentas · ${totals.admins} de recepción · ${totals.guests} huéspedes`}
      >
        <button
          onClick={() => setCreating(true)}
          className="rounded-full px-4 py-1.5 text-sm transition-colors bg-primary text-white hover:opacity-80"
        >
          + Nuevo administrador
        </button>
      </PageHeader>

      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <input
          type="search"
          className="input sm:max-w-xs"
          placeholder="Buscar por nombre o email"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Buscar usuarios"
        />
        <select className="input sm:w-48" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} aria-label="Filtrar por rol">
          <option value="todos">Todos los roles</option>
          <option value={ROLES.ADMIN}>{ROLE_LABELS[ROLES.ADMIN]}</option>
          <option value={ROLES.GUEST}>{ROLE_LABELS[ROLES.GUEST]}</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-card border border-line bg-surface shadow-sm">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="eyebrow border-b border-line">
            <tr>
              <th className="px-6 py-4 font-medium">Usuario</th>
              <th className="px-6 py-4 font-medium">Teléfono</th>
              <th className="px-6 py-4 font-medium">Alta</th>
              <th className="px-6 py-4 font-medium">Reservas</th>
              <th className="px-6 py-4 font-medium">Rol</th>
              <th className="px-6 py-4 font-medium text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {filtered.map((u) => {
              const isMe = u.id === me.id;
              const total = getReservationsByUser(u.id).length;
              const active = countActiveReservations(u.id);
              return (
                <tr key={u.id} className="transition hover:bg-bg">
                  <td className="px-6 py-5">
                    <p className="font-medium">
                      {u.name} {isMe && <span className="ml-1 text-xs text-muted">(vos)</span>}
                    </p>
                    <p className="text-xs text-muted">{u.email}</p>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-muted">{u.phone || "—"}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-muted">{formatDate(u.createdAt)}</td>
                  <td className="px-6 py-5">
                    {total}
                    {active > 0 && <span className="ml-1 text-xs text-warn-text">({active} activas)</span>}
                  </td>
                  <td className="px-6 py-5">
                    <span
                      className={`badge ${u.role === ROLES.ADMIN ? "bg-primary text-white" : "bg-line text-muted"}`}
                    >
                      {ROLE_LABELS[u.role]}
                    </span>
                  </td>
                  <td className="px-6 py-5 text-right">
                    <button
                      className="rounded-card px-3 py-1.5 text-sm font-medium text-bad-text hover:bg-bad-bg disabled:cursor-not-allowed disabled:opacity-40"
                      disabled={isMe}
                      onClick={() => setToDelete(u)}
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-muted">
                  No hay usuarios que coincidan con la búsqueda.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {creating && (
        <Modal title="Nuevo administrador" onClose={() => setCreating(false)}>
          <AdminForm onGuardar={handleCreateAdmin} onCancelar={() => setCreating(false)} />
        </Modal>
      )}

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Eliminar cuenta"
        message={toDelete ? `¿Seguro que querés eliminar la cuenta de ${toDelete.name}? Esta acción no se puede deshacer.` : ""}
        confirmLabel="Eliminar"
        danger
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}
