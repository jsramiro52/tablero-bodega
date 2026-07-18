import './globals.css';

export const metadata = {
  title: 'Despacho Bodega — FORTALEZA_APEX',
  description: 'Órdenes no-Full pendientes de despacho',
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
