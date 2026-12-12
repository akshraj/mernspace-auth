import {
    Column,
    Entity,
    PrimaryGeneratedColumn,
    ManyToOne,
    UpdateDateColumn,
    CreateDateColumn,
} from "typeorm"
import { User } from "./User"

@Entity({
    name: "refreshTokens",
})
export class RefreshToken {
    @PrimaryGeneratedColumn()
    id: number

    @Column({ type: "timestamptz", name: "expires_at" })
    expiresAt: Date

    @ManyToOne(() => User)
    user: User

    @UpdateDateColumn({ name: "updated_at" })
    updatedAt: number

    @CreateDateColumn({ name: "created_at" })
    createdAt: number
}
