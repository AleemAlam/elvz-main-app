'use client'

import { useState } from 'react'
import { Instagram, Trash2, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'

type ConnectedInstagramCardProps = {
  id: string
  username: string
  pageName: string
  profilePicUrl?: string
  onDisconnect: () => void
}

/**
 * Card displaying a connected Instagram account
 */
export function ConnectedInstagramCard({
  id,
  username,
  pageName,
  profilePicUrl,
  onDisconnect,
}: ConnectedInstagramCardProps) {
  const [isDisconnecting, setIsDisconnecting] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)

  const handleDisconnect = async () => {
    setIsDisconnecting(true)
    try {
      const res = await fetch(`/api/instagram/disconnect?id=${id}`, {
        method: 'DELETE',
      })
      if (res.ok) {
        onDisconnect()
        setDialogOpen(false)
      }
    } catch (error) {
      console.error('Failed to disconnect:', error)
    } finally {
      setIsDisconnecting(false)
    }
  }

  return (
    <div className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-900 p-4">
      <div className="flex items-center gap-3">
        <Avatar className="h-12 w-12">
          <AvatarImage src={profilePicUrl} alt={username} />
          <AvatarFallback className="bg-linear-to-br from-purple-500 to-pink-500">
            <Instagram className="h-5 w-5 text-white" />
          </AvatarFallback>
        </Avatar>
        <div>
          <p className="font-medium text-white">@{username}</p>
          <p className="text-sm text-zinc-400">{pageName}</p>
        </div>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-zinc-400 hover:text-red-500"
          >
            <Trash2 className="h-4 w-4" />
            <span className="sr-only">Disconnect</span>
          </Button>
        </DialogTrigger>
        <DialogContent className="border-zinc-800 bg-zinc-950">
          <DialogHeader>
            <DialogTitle className="text-white">
              Disconnect Instagram?
            </DialogTitle>
            <DialogDescription className="text-zinc-400">
              This will remove @{username} from your connected accounts. You can
              reconnect anytime.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="ghost"
              onClick={() => setDialogOpen(false)}
              disabled={isDisconnecting}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDisconnect}
              disabled={isDisconnecting}
            >
              {isDisconnecting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Disconnecting...
                </>
              ) : (
                'Disconnect'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
