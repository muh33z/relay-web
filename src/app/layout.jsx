import { Inter, DM_Sans } from 'next/font/google'
import { AuthProvider } from "@/context/AuthContext"
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const dmSans = DM_Sans({ subsets: ['latin'], variable: '--font-dm-sans' })

export default function RootLayout({ children }) {
    return (
        <html lang="en" className={`${inter.variable} ${dmSans.variable}`}>
            <body>
                <AuthProvider>
                    {children}
                </AuthProvider>
            </body>
        </html>
    )
}