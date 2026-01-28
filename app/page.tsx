import { BackgroundRemover } from "@/components/background-remover";
import { RiImageEditLine } from "@remixicon/react";

export default function Page() {
    return (
        <main className="min-h-screen bg-background text-foreground selection:bg-black selection:text-white dark:selection:bg-white dark:selection:text-black font-sans antialiased">
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff15_1px,transparent_1px),linear-gradient(to_bottom,#ffffff15_1px,transparent_1px)] bg-[size:14px_14px] pointer-events-none z-0"></div>

            {/* Standard Header */}
            <header className="fixed top-0 left-0 right-0 h-16 border-b border-border bg-background/80 backdrop-blur-md z-50 flex items-center justify-between px-6 sm:px-8">
                <div className="flex items-center gap-2">
                    <h1 className="text-xl font-black tracking-tighter text-foreground">
                        Checkered.
                    </h1>
                </div>
                <div className="flex items-center gap-4">
                </div>
            </header>

            <div className="relative z-10 flex flex-col items-center pt-24 pb-12 px-4 sm:px-6 min-h-screen">
                {/* Main Component */}
                <div className="w-full max-w-6xl flex-1 flex flex-col">
                    {/* Subtle Tagline for context */}
                    <div className="mb-8 text-center">
                        <p className="text-muted-foreground font-medium">
                            On-device Background Remover
                        </p>
                    </div>

                    <BackgroundRemover />
                </div>

                {/* Footer moved to bottom or simple copyright */}
                <footer className="mt-auto pt-10 text-center text-muted-foreground text-xs">
                    <p>&copy; {new Date().getFullYear()} Checkered</p>
                </footer>
            </div>
        </main>
    );
}