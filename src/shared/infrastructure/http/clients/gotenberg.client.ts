import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import FormData from 'form-data';

@Injectable()
export class GotenbergClient {
    private readonly host: string;
    private readonly port: number;

    constructor(private readonly config: ConfigService) {
        this.host = this.config.getOrThrow<string>('GOTENBERG_HOST');
        this.port = this.config.getOrThrow<number>('GOTENBERG_PORT');
    }

    async convertLibreOffice(form: FormData): Promise<Buffer> {
        const response = await axios.post(`http://${this.host}:${this.port}/forms/libreoffice/convert`, form, {
            headers: {
                ...form.getHeaders(),
            },
            responseType: 'arraybuffer',
        });
        return Buffer.from(response.data);
    }
}
