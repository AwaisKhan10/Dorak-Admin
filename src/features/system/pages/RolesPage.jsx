import { useState } from 'react'
import { useLocale } from '@/i18n/locale'
import { Tx } from '@/components/ui/Tx'
import { Label } from '@/components/ui/Label'
import { Check, Pencil, Shield, Trash2, Users } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { SelectField, TextField } from '@/components/ui/Fields'
import { Toggle } from '@/components/ui/Toggle'
import { useContent } from '@/features/content/context/ContentContext'
import { permissionSections } from '@/features/content/data/store'
import { MoreMenu } from '@/components/ui/MoreMenu'
import { DeleteGameModal } from '@/features/content/components/DeleteGameModal'
import { DataBody, PageDataGate } from '@/components/ui/DataReady'
import { usePersist } from '@/hooks/usePersist'

const roles = ['Super Admin', 'Admin', 'Content', 'Support', 'Reports']

const emptyAdmin = { name: '', email: '', password: '', role: 'Admin' }

export function RolesPage() {
  const { t } = useLocale()
  const { admins, addAdmin, addRole, deleteAdmin, roles: apiRoles, isResourceLoading, isLoaded } = useContent()
  const [roleOpen, setRoleOpen] = useState(false)
  const [adminOpen, setAdminOpen] = useState(false)
  const [roleName, setRoleName] = useState('')
  const [perms, setPerms] = useState(() => Object.fromEntries(permissionSections.map((item) => [item, false])))
  const [admin, setAdmin] = useState(emptyAdmin)
  const [confirm, setConfirm] = useState(null)
  const [savingRole, persistRole] = usePersist()
  const [savingAdmin, persistAdmin] = usePersist()

  async function saveRole() {
    if (!roleName.trim() || savingRole) return
    await persistRole(
      () => addRole({ name: roleName.trim(), permissions: perms }),
      () => {
        setRoleOpen(false)
        setRoleName('')
        setPerms(Object.fromEntries(permissionSections.map((item) => [item, false])))
      },
      { successMessage: 'Role created successfully' },
    )
  }

  async function saveAdmin() {
    if (!admin.name.trim() || !admin.email.trim() || !admin.password.trim() || savingAdmin) return
    await persistAdmin(
      () => addAdmin({
        name: admin.name.trim(),
        email: admin.email.trim(),
        password: admin.password,
        role: admin.role,
      }),
      () => {
        setAdmin(emptyAdmin)
        setAdminOpen(false)
      },
      { successMessage: 'Admin added successfully' },
    )
  }

  const roleNames = apiRoles?.length ? apiRoles.map((item) => item.name) : roles
  const leftPerms = permissionSections.filter((_, index) => index % 2 === 0)
  const rightPerms = permissionSections.filter((_, index) => index % 2 === 1)
  const roleList = apiRoles?.length ? apiRoles : roles.map((name) => ({ id: name, name }))

  return (
    <PageDataGate
      loading={isResourceLoading('admins', admins)}
      hasData={admins.length > 0 || isLoaded('admins')}
      columns={5}
      rows={5}
    >
      <div className="page">
        <div className="toolbar">
          <Button onClick={() => setRoleOpen(true)}>Create Role</Button>
          <Button onClick={() => setAdminOpen(true)}>Add Admin</Button>
        </div>

        <section className="table-card card">
          <DataBody
            loading={isResourceLoading('admins', admins)}
            items={admins}
            emptyIcon={Users}
            emptyTitle="No admins yet"
            emptyDescription="Add staff accounts to manage Dorak content and support."
            emptyAction={<Button onClick={() => setAdminOpen(true)}>Add Admin</Button>}
          >
            <table className="data-table">
              <thead>
                <tr>
                  <th><Tx>Name</Tx></th>
                  <th><Tx>Email</Tx></th>
                  <th><Tx>Role</Tx></th>
                  <th><Tx>Last Active</Tx></th>
                  <th><Tx>Actions</Tx></th>
                </tr>
              </thead>
              <tbody>
                {admins.map((item) => (
                  <tr key={item.id}>
                    <td><strong>{item.name}</strong></td>
                    <td>{item.email}</td>
                    <td className="link-purple">{item.role}</td>
                    <td>{item.lastActive}</td>
                    <td>
                      <div className="icon-row">
                        <button className="icon-btn ghost" aria-label="Edit"><Pencil size={16} /></button>
                        <MoreMenu
                          items={[
                            { label: 'Delete', icon: <Trash2 size={14} />, danger: true, onClick: () => setConfirm(item) },
                          ]}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </DataBody>
        </section>

        <section className="table-card card">
          <DataBody
            loading={isResourceLoading('roles', apiRoles)}
            items={roleList}
            emptyIcon={Shield}
            emptyTitle="No roles configured"
            emptyDescription="Create roles to control what each admin can access."
            emptyAction={<Button onClick={() => setRoleOpen(true)}>Create Role</Button>}
          >
            <table className="data-table perm-table">
              <thead>
                <tr>
                  <th><Tx>Section</Tx></th>
                  {roles.map((role) => <th key={role}>{role}</th>)}
                </tr>
              </thead>
              <tbody>
                {permissionSections.map((section) => (
                  <tr key={section}>
                    <td>{section}</td>
                    {roles.map((role) => (
                      <td key={role}>
                        <span className="check-circle"><Check size={14} /></span>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </DataBody>
        </section>

        <Modal open={roleOpen} onClose={() => setRoleOpen(false)} className="form-modal wide-modal">
          <h2>{t('Create Role')}</h2>
          <Label>Role Name</Label>
          <TextField placeholder="Here ..." value={roleName} onChange={(event) => setRoleName(event.target.value)} />
          <div className="perm-columns">
            <div>
              {leftPerms.map((item) => (
                <Toggle key={item} checked={perms[item]} onChange={(on) => setPerms({ ...perms, [item]: on })} label={item} />
              ))}
            </div>
            <div>
              {rightPerms.map((item) => (
                <Toggle key={item} checked={perms[item]} onChange={(on) => setPerms({ ...perms, [item]: on })} label={item} />
              ))}
            </div>
          </div>
          <Button className="btn-pill" onClick={saveRole} loading={savingRole} style={{ marginTop: 16 }}>
            {savingRole ? 'Saving...' : 'Save Role'}
          </Button>
          <button type="button" className="modal-x" onClick={() => setRoleOpen(false)} aria-label="Close">×</button>
        </Modal>

        <Modal open={adminOpen} onClose={() => setAdminOpen(false)} className="form-modal">
          <h2>{t('Add Admin')}</h2>
          <Label>Admin Name</Label>
          <TextField placeholder="Here..." value={admin.name} onChange={(event) => setAdmin({ ...admin, name: event.target.value })} />
          <Label>Admin Email</Label>
          <TextField placeholder="Here..." value={admin.email} onChange={(event) => setAdmin({ ...admin, email: event.target.value })} />
          <Label>Password</Label>
          <TextField type="password" placeholder="Here..." value={admin.password} onChange={(event) => setAdmin({ ...admin, password: event.target.value })} />
          <Label>Roles</Label>
          <SelectField value={admin.role} onChange={(event) => setAdmin({ ...admin, role: event.target.value })}>
            {roleNames.map((role) => <option key={role}>{role}</option>)}
          </SelectField>
          <Button className="btn-pill" onClick={saveAdmin} loading={savingAdmin} style={{ marginTop: 16 }}>
            {savingAdmin ? 'Saving...' : 'Save Admin'}
          </Button>
          <button type="button" className="modal-x" onClick={() => setAdminOpen(false)} aria-label="Close">×</button>
        </Modal>
        <DeleteGameModal
          open={Boolean(confirm)}
          gameName={confirm?.name}
          title="Remove Admin?"
          message={`This will remove '${confirm?.name || 'this admin'}' from the staff list.`}
          confirmLabel="Remove Admin"
          onCancel={() => setConfirm(null)}
          onConfirm={async () => {
            await deleteAdmin(confirm.id)
            setConfirm(null)
          }}
        />
      </div>
    </PageDataGate>
  )
}
