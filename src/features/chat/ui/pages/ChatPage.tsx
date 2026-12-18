import { useState } from "react";
import { Alert, Box, Stack, Typography } from "@mui/material";
import useRealtimeConnection from "@/shared/realtime/useRealtimeConnection";
import {
  useSurfaceColors,
  useSurfaceInputSx,
} from "@/shared/theme/useSurfaceColors";
import SurfaceCard from "@/shared/ui/data-table/SurfaceCard";
import ConfirmDialog from "@/shared/ui/dialogs/ConfirmDialog";
import SearchField from "@/shared/ui/form/SearchField";
import {
  messagesOfStore,
  searchResultsLabel,
  type ChatMessage,
} from "../../domain/chatMessage";
import { chatGateway } from "../../data/chatGateway";
import { useChatChannel } from "../../application/useChatChannel";
import { useChatComposer } from "../../application/useChatComposer";
import {
  useChatSearch,
  useRemoveFromChatSearch,
} from "../../application/useChatSearch";
import { useChatTyping } from "../../application/useChatTyping";
import { ChatHeader } from "../components/ChatHeader";
import { ChatInput } from "../components/ChatInput";
import { ChatMessages } from "../components/ChatMessages";
import { TypingIndicator } from "../components/TypingIndicator";

const ChatPage = () => {
  const colors = useSurfaceColors();
  const inputSx = useSurfaceInputSx();
  const [searchQuery, setSearchQuery] = useState("");
  const [deleting, setDeleting] = useState<ChatMessage | null>(null);
  const [deletePending, setDeletePending] = useState(false);
  const connected = useRealtimeConnection();

  const removeFromSearch = useRemoveFromChatSearch();
  const channel = useChatChannel({
    noTokenError: "Sessão sem token. Faça login para usar o chat.",
    connectError:
      "Não foi possível conectar ao chat em tempo real. Reconectando...",
    clearErrorOnConnect: true,
    syncDeletes: true,
    onDeleted: removeFromSearch,
  });
  const search = useChatSearch(searchQuery, channel.session?.account.id);
  const typing = useChatTyping(channel.socket);
  const composer = useChatComposer({
    socket: channel.socket,
    selectedUnitId: channel.selectedUnitId,
    sendError: "Falha ao enviar mensagem.",
    imageError: "Não foi possível carregar a imagem selecionada.",
    onError: channel.setError,
    beforeSend: typing.stopTyping,
    onTextChange: typing.notifyTyping,
  });

  const handleConfirmDelete = async () => {
    if (!channel.socket || !deleting) return;
    setDeletePending(true);
    try {
      const ack = await chatGateway.deleteMessage(channel.socket, deleting.id);
      if (!ack.ok) channel.setError(ack.error || "Falha ao excluir mensagem.");
    } finally {
      setDeletePending(false);
      setDeleting(null);
    }
  };

  const searching = Boolean(searchQuery.trim());
  const shownMessages = messagesOfStore(
    searching ? (search.results ?? []) : channel.messages,
    channel.selectedUnitId,
  );
  const hasUnits = Boolean(channel.session?.units.length);

  return (
    <>
      <Box
        sx={{
          height: "calc(100vh - 128px)",
          minHeight: 520,
        }}
      >
        <SurfaceCard
          title="Chat entre unidades"
          description="Comunicação em tempo real entre matriz e filiais."
          actions={
            <ChatHeader
              session={channel.session}
              selectedUnitId={channel.selectedUnitId}
              onUnitChange={channel.setSelectedUnitId}
              isConnected={connected}
              onRefresh={channel.refresh}
            />
          }
        >
          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={1.5}
            alignItems={{ xs: "stretch", sm: "center" }}
            px={3}
            py={2}
            sx={{ borderBottom: `1px solid ${colors.border}` }}
          >
            <SearchField
              clearable
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Buscar mensagens"
              inputProps={{ "aria-label": "Buscar mensagens" }}
              sx={{ ...inputSx, maxWidth: { sm: 360 } }}
            />
            {searching && (
              <Typography
                variant="body2"
                role="status"
                sx={{ color: colors.textSecondary }}
              >
                {search.searching
                  ? "Buscando..."
                  : searchResultsLabel(shownMessages.length, searchQuery)}
              </Typography>
            )}
          </Stack>

          {channel.error && (
            <Alert
              severity="error"
              onClose={() => channel.setError(null)}
              sx={{ mx: 3, mt: 2 }}
            >
              {channel.error}
            </Alert>
          )}
          {channel.session && !hasUnits && (
            <Alert severity="info" sx={{ mx: 3, mt: 2 }}>
              Você não tem acesso a nenhuma unidade. Contate o administrador.
            </Alert>
          )}

          <Box sx={{ flex: 1, minHeight: 0 }}>
            <ChatMessages
              messages={shownMessages}
              loading={channel.loading}
              currentUserId={channel.session?.account.id}
              onDeleteMessage={setDeleting}
              emptyTitle={searching ? "Nenhuma mensagem encontrada" : undefined}
              emptyHint={searching ? "Tente outro termo de busca." : undefined}
            />
          </Box>

          <Box
            px={3}
            pt={1.5}
            pb={2.5}
            sx={{ borderTop: `1px solid ${colors.border}` }}
          >
            <Box sx={{ minHeight: 24, mb: 1 }} aria-live="polite">
              {typing.typingLabel && (
                <TypingIndicator userName={typing.typingLabel} />
              )}
            </Box>
            <ChatInput
              disabled={!channel.session || !connected}
              sending={composer.sending}
              text={composer.text}
              imagePreview={composer.attachment?.base64 ?? null}
              imageName={composer.attachment?.name}
              onTextChange={composer.setText}
              onImageSelect={(file) => void composer.attach(file)}
              onImageClear={composer.clearAttachment}
              onInvalidImage={channel.setError}
              onSend={() => void composer.send()}
            />
          </Box>
        </SurfaceCard>
      </Box>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Excluir mensagem"
        message="Tem certeza que deseja excluir esta mensagem? Ela some para todas as unidades."
        confirmLabel="Excluir"
        loading={deletePending}
        onConfirm={() => void handleConfirmDelete()}
        onClose={() => setDeleting(null)}
      />
    </>
  );
};

export default ChatPage;
