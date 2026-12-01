import * as TabsPrimitive from "@radix-ui/react-tabs"
import type * as React from "react"
import { createContext, type RefObject, useContext, useRef, useState } from "react"

import { cn } from "@/lib/utils"

type TabsState = {
  value: string | undefined
  /** Where this strip's active pill was last drawn, so the next one slides from there */
  pill: RefObject<DOMRect | null>
  /** False until the user picks a tab: the first panel shows without animating on page load */
  switched: boolean
}

const TabsContext = createContext<TabsState | null>(null)

export const useTabsState = () => useContext(TabsContext)

export function Tabs({
  className,
  value: valueProp,
  defaultValue,
  onValueChange,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Root>) {
  const [internal, setInternal] = useState(defaultValue)
  const [switched, setSwitched] = useState(false)
  const value = valueProp ?? internal
  const pill = useRef<DOMRect | null>(null)

  return (
    <TabsContext.Provider value={{ value, pill, switched }}>
      <TabsPrimitive.Root
        data-slot="tabs"
        className={cn("group/tabs flex flex-col gap-2", className)}
        value={value}
        onValueChange={(next) => {
          setInternal(next)
          setSwitched(true)
          onValueChange?.(next)
        }}
        {...props}
      />
    </TabsContext.Provider>
  )
}
