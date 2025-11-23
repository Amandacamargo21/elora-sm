import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Criar usuário admin
  const adminPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@clinica.com' },
    update: {},
    create: {
      email: 'admin@clinica.com',
      password: adminPassword,
      role: 'ADMIN',
    },
  });

  console.log('✅ Admin user created:', admin.email);

  // Criar profissional de exemplo
  const professionalPassword = await bcrypt.hash('prof123', 10);
  const professionalUser = await prisma.user.upsert({
    where: { email: 'profissional@clinica.com' },
    update: {},
    create: {
      email: 'profissional@clinica.com',
      password: professionalPassword,
      role: 'PROFESSIONAL',
      professional: {
        create: {
          name: 'Dr. João Silva',
          cpf: '12345678901',
          phone: '11999999999',
          specialization: 'Clínico Geral',
          license: 'CRM123456',
        },
      },
    },
  });

  console.log('✅ Professional user created:', professionalUser.email);

  // Criar cliente de exemplo
  const clientPassword = await bcrypt.hash('client123', 10);
  const clientUser = await prisma.user.upsert({
    where: { email: 'cliente@clinica.com' },
    update: {},
    create: {
      email: 'cliente@clinica.com',
      password: clientPassword,
      role: 'CLIENT',
      client: {
        create: {
          name: 'Maria Santos',
          cpf: '98765432100',
          phone: '11988888888',
          birthDate: new Date('1990-01-15'),
          address: 'Rua Exemplo, 123',
        },
      },
    },
  });

  console.log('✅ Client user created:', clientUser.email);

  // Buscar o profissional criado
  const professional = await prisma.professional.findUnique({
    where: { userId: professionalUser.id }
  });

  if (professional) {
    // Criar horários de exemplo para o profissional (Segunda a Sexta)
    for (let day = 1; day <= 5; day++) {
      await prisma.schedule.upsert({
        where: {
          id: `schedule-${day}-morning`
        },
        update: {},
        create: {
          id: `schedule-${day}-morning`,
          professionalId: professional.id,
          dayOfWeek: day,
          startTime: '08:00',
          endTime: '12:00',
          active: true
        }
      });

      await prisma.schedule.upsert({
        where: {
          id: `schedule-${day}-afternoon`
        },
        update: {},
        create: {
          id: `schedule-${day}-afternoon`,
          professionalId: professional.id,
          dayOfWeek: day,
          startTime: '14:00',
          endTime: '18:00',
          active: true
        }
      });
    }

    console.log('✅ Schedules created for professional');

    // Buscar o cliente criado
    const client = await prisma.client.findUnique({
      where: { userId: clientUser.id }
    });

    if (client) {
      // Criar um agendamento de exemplo (próxima segunda-feira às 10:00)
      const nextMonday = new Date();
      nextMonday.setDate(nextMonday.getDate() + ((1 + 7 - nextMonday.getDay()) % 7 || 7));
      nextMonday.setHours(0, 0, 0, 0);

      await prisma.appointment.upsert({
        where: {
          id: 'appointment-example-1'
        },
        update: {},
        create: {
          id: 'appointment-example-1',
          clientId: client.id,
          professionalId: professional.id,
          date: nextMonday,
          startTime: '10:00',
          endTime: '11:00',
          status: 'SCHEDULED',
          notes: 'Consulta de rotina'
        }
      });

      console.log('✅ Sample appointment created');
    }
  }

  console.log('🎉 Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
