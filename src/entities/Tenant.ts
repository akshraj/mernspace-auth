import {
    Column,
    CreateDateColumn,
    Entity,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from "typeorm"

@Entity({
    name: "tenants",
})
export class Tenant {
    @PrimaryGeneratedColumn()
    id: number

    @Column("varchar", {
        length: 100,
    })
    name: string

    @Column("varchar", {
        length: 255,
    })
    address: string

    @UpdateDateColumn({ name: "updated_at" })
    updatedAt: number

    @CreateDateColumn({ name: "created_at" })
    createdAt: number
}
