import { NavLink, Outlet } from 'react-router-dom'

const tabClass = ({ isActive }) =>
  `rounded-full px-4 py-2 text-sm font-semibold ${
    isActive ? 'bg-navy text-cyan' : 'bg-white hover:bg-cyan'
  }`

export default function AdminLayout() {
  return (
    <>
      <h1 className="font-heading text-3xl font-bold">
        Admin <span className="text-cyan">Dashboard</span>
      </h1>
      <div className="mt-4 flex gap-2">
        <NavLink to="/admin/products" className={tabClass}>Products</NavLink>
        <NavLink to="/admin/orders" className={tabClass}>Orders</NavLink>
      </div>
      <div className="mt-6">
        <Outlet />
      </div>
    </>
  )
}