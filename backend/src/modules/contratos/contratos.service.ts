import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Contrato } from './entities/contrato.entity';
import { TipoContrato } from './entities/tipo-contrato.entity';
import { ContratoItem } from './entities/contrato-item.entity';

@Injectable()
export class ContratosService {
  constructor(
    @InjectRepository(Contrato)
    private readonly contratoRepo: Repository<Contrato>,
    @InjectRepository(TipoContrato)
    private readonly tipoContratoRepo: Repository<TipoContrato>,
    @InjectRepository(ContratoItem)
    private readonly contratoItemRepo: Repository<ContratoItem>,
  ) {}

  async findAllTipos() {
    return this.tipoContratoRepo.find({
      relations: { diasEntrega: true },
    });
  }

  async findAllContratos() {
    return this.contratoRepo.find({
      relations: { tipoContrato: true, items: true },
      order: { fechaInicio: 'DESC' },
    });
  }

  async findContrato(id: number) {
    const contrato = await this.contratoRepo.findOne({
      where: { id },
      relations: {
        tipoContrato: { diasEntrega: true },
        items: { alimento: { alimentosUm: { unidadMedida: true } } },
      },
      // relations: [
      //   'tipoContrato',
      //   'tipoContrato.diasEntrega',
      //   'items',
      //   'items.alimento',
      //   'items.alimento.alimentosUm',
      //   'items.alimento.alimentosUm.unidadMedida',
      // ],
    });
    if (!contrato) throw new NotFoundException('Contrato no encontrado');
    return contrato;
  }

  async findActiveContratos(fecha: string) {
    // Busca contratos cuya fecha esté entre inicio y fin
    const activeDate = new Date(fecha);
    const contratos = await this.contratoRepo
      .createQueryBuilder('contrato')
      .leftJoinAndSelect('contrato.tipoContrato', 'tipoContrato')
      .leftJoinAndSelect('tipoContrato.diasEntrega', 'diasEntrega')
      .leftJoinAndSelect('contrato.items', 'items')
      .leftJoinAndSelect('items.alimento', 'alimento')
      .leftJoinAndSelect('alimento.alimentosUm', 'alimentosUm')
      .leftJoinAndSelect('alimentosUm.unidadMedida', 'unidadMedida')
      .where('contrato.fechaInicio <= :fecha', { fecha: activeDate })
      .andWhere('contrato.fechaFin >= :fecha', { fecha: activeDate })
      .getMany();

    return contratos;
  }

  async createContrato(data: any) {
    const contrato = this.contratoRepo.create({
      tipoContratoId: data.tipoContratoId,
      nombreProveedor: data.nombreProveedor,
      fechaInicio: new Date(data.fechaInicio),
      fechaFin: new Date(data.fechaFin),
    });

    const saved = await this.contratoRepo.save(contrato);

    if (data.items && data.items.length > 0) {
      const items = data.items.map((item: any) =>
        this.contratoItemRepo.create({
          contratoId: saved.id,
          alimentoId: item.alimentoId,
          cantidadAdjudicada: item.cantidadAdjudicada || 0,
          precioUnitarioBs: item.precioUnitarioBs,
          saldoArrastre: item.cantidadAdjudicada || 0, // Inicia igual a la adjudicada
        }),
      );
      await this.contratoItemRepo.save(items);
    }

    return this.findContrato(saved.id);
  }
}
