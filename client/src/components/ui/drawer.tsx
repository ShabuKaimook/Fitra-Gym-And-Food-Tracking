// shadcn drawer (vaul), trimmed to what the app uses: from the bottom only, in the app's card look.
import { cn } from "cn"
import type { ComponentProps } from "react"
import { Drawer as DrawerPrimitive } from "vaul"

export const Drawer = DrawerPrimitive.Root
export const DrawerTitle = DrawerPrimitive.Title

export const DrawerContent = ({ className, children, ...props }: ComponentProps<typeof DrawerPrimitive.Content>) => (
  <DrawerPrimitive.Portal>
    <DrawerPrimitive.Overlay className="fixed inset-0 z-50 bg-ink/40" />
    <DrawerPrimitive.Content
      data-slot="drawer-content"
      className={cn(
        "fixed inset-x-0 bottom-0 z-50 flex max-h-[85dvh] flex-col rounded-t-4xl bg-surface text-ink shadow-float outline-none",
        className,
      )}
      {...props}
    >
      <div className="mx-auto mt-3 h-1 w-10 flex-none rounded-full bg-track" />
      {children}
    </DrawerPrimitive.Content>
  </DrawerPrimitive.Portal>
)
