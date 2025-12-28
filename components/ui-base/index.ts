/**
 * Base UI 컴포넌트 Barrel Export
 *
 * @base-ui/react 기반 컴포넌트들을 export합니다.
 * 마이그레이션이 완료된 컴포넌트부터 순차적으로 추가됩니다.
 *
 * 사용법:
 * import { Separator } from "@/components/ui-base"
 */

// Utilities
export * from "./utils"

// Components (마이그레이션 완료 순서로 추가)
export { Separator } from "./separator"
export { Progress } from "./progress"
export { Switch } from "./switch"
export type { SwitchProps, SwitchState } from "./switch"
export { Checkbox } from "./checkbox"
export type { CheckboxProps, CheckboxState } from "./checkbox"
export { Tabs, TabsList, TabsTrigger, TabsContent } from "./tabs"
export type { TabsProps, TabsListProps, TabsTriggerProps, TabsContentProps } from "./tabs"
export { Label } from "./label"
export type { LabelProps } from "./label"
export { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "./accordion"
export type { AccordionProps, AccordionItemProps, AccordionTriggerProps, AccordionContentProps, AccordionItemState } from "./accordion"
export {
  Dialog,
  DialogTrigger,
  DialogPortal,
  DialogClose,
  DialogOverlay,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
} from "./dialog"
export type {
  DialogProps,
  DialogTriggerProps,
  DialogPortalProps,
  DialogCloseProps,
  DialogOverlayProps,
  DialogContentProps,
  DialogHeaderProps,
  DialogFooterProps,
  DialogTitleProps,
  DialogDescriptionProps,
  DialogPopupState,
  DialogBackdropState,
} from "./dialog"
export {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "./select"
export type {
  SelectProps,
  SelectState,
  SelectItemState,
  SelectChangeEventDetails,
  SelectGroupProps,
  SelectValueProps,
  SelectTriggerProps,
  SelectContentProps,
  SelectLabelProps,
  SelectItemProps,
  SelectSeparatorProps,
  SelectScrollUpButtonProps,
  SelectScrollDownButtonProps,
} from "./select"
export {
  DropdownMenu,
  DropdownMenuPortal,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
} from "./dropdown-menu"
export type {
  DropdownMenuProps,
  DropdownMenuTriggerProps,
  DropdownMenuPortalProps,
  DropdownMenuContentProps,
  DropdownMenuGroupProps,
  DropdownMenuItemProps,
  DropdownMenuCheckboxItemProps,
  DropdownMenuRadioGroupProps,
  DropdownMenuRadioItemProps,
  DropdownMenuLabelProps,
  DropdownMenuSeparatorProps,
  DropdownMenuShortcutProps,
  DropdownMenuSubProps,
  DropdownMenuSubTriggerProps,
  DropdownMenuSubContentProps,
  DropdownMenuItemState,
  DropdownMenuContentState,
} from "./dropdown-menu"
export { RadioGroup, RadioGroupItem } from "./radio-group"
export type { RadioGroupProps, RadioGroupItemProps, RadioGroupState, RadioState } from "./radio-group"
export { Collapsible, CollapsibleTrigger, CollapsibleContent } from "./collapsible"
export type {
  CollapsibleProps,
  CollapsibleTriggerProps,
  CollapsibleContentProps,
  CollapsibleState,
  CollapsiblePanelState,
} from "./collapsible"
export { ScrollArea, ScrollBar } from "./scroll-area"
export type {
  ScrollAreaProps,
  ScrollBarProps,
  ScrollAreaState,
  ScrollBarState,
} from "./scroll-area"
export {
  AlertDialog,
  AlertDialogPortal,
  AlertDialogOverlay,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogAction,
  AlertDialogCancel,
} from "./alert-dialog"
export type {
  AlertDialogProps,
  AlertDialogTriggerProps,
  AlertDialogPortalProps,
  AlertDialogOverlayProps,
  AlertDialogContentProps,
  AlertDialogHeaderProps,
  AlertDialogFooterProps,
  AlertDialogTitleProps,
  AlertDialogDescriptionProps,
  AlertDialogActionProps,
  AlertDialogCancelProps,
  AlertDialogPopupState,
  AlertDialogBackdropState,
} from "./alert-dialog"
export {
  Sheet,
  SheetTrigger,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetDescription,
} from "./sheet"
export type {
  SheetProps,
  SheetTriggerProps,
  SheetCloseProps,
  SheetContentProps,
  SheetHeaderProps,
  SheetFooterProps,
  SheetTitleProps,
  SheetDescriptionProps,
  SheetSide,
  SheetPopupState,
  SheetBackdropState,
} from "./sheet"

// Pure HTML Components (Phase 4.4)
export { Alert, AlertTitle, AlertDescription } from "./alert"
export { Button, buttonVariants } from "./button"
export type { ButtonProps } from "./button"
export { Badge, badgeVariants } from "./badge"
export type { BadgeProps } from "./badge"
export { Avatar, AvatarImage, AvatarFallback } from "./avatar"
export type { AvatarProps, AvatarImageProps, AvatarFallbackProps } from "./avatar"
export { Card, CardHeader, CardFooter, CardTitle, CardDescription, CardContent } from "./card"
export { GlowCard } from "./glow-card"
export { Input } from "./input"
export { Textarea } from "./textarea"
export { Skeleton } from "./skeleton"
export { Toaster } from "./sonner"
export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableCaption,
} from "./table"
export {
  useFormField,
  Form,
  FormItem,
  FormLabel,
  FormControl,
  FormDescription,
  FormMessage,
  FormField,
} from "./form"