import { seedAdminUser } from "./admin.seed"

export const runSeeds = async () => {
    await seedAdminUser()
}
