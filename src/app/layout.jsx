import Script from 'next/script'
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

            <Script
                type='module'
                src='https://unpkg.com/ionicons@7.1.0/dist/ionicons/ionicons.esm.js'
                strategy='afterInteractive'
            ></Script>

            <Script
                noModule
                src='https://unpkg.com/ionicons@7.1.0/dist/ionicons/ionicons.js'
                strategy='afterInteractive'
            ></Script>
        </html>
    )
}