import Script from 'next/script'
import { Inter, Savate } from 'next/font/google'
import { AuthProvider } from "@/context/AuthContext"
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const savate = Savate({ subsets: ['latin'], variable: '--font-savate' })

export default function RootLayout({ children }) {
    return (
        <html lang="en" className={`${inter.variable} ${savate.variable}`}>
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