import { UserProfile } from "../user/UserProfile";

export default interface ChatMessage {
    id: string,
    msg_content: string,
    created_at: Date,
    user: UserProfile
}