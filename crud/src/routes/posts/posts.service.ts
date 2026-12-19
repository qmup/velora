import { Injectable } from '@nestjs/common'
import { PrismaService } from '../../shared/services/prisma.service.js'

@Injectable()
export class PostsService {
  constructor(private readonly prisma: PrismaService) {}
  getPosts() {
    return this.prisma.post.findMany()
  }

  createPost(body: any) {
    return this.prisma.post.create({
      data: {
        content: body.content,
        title: body.title,
        authorId: 1,
      },
    })
  }

  getPost(id: number) {
    return this.prisma.post.findUnique({ where: { id } })
  }

  updatePost(id: number, body: any) {
    return this.prisma.post.update({ where: { id }, data: body })
  }

  deletePost(id: number) {
    return this.prisma.post.delete({ where: { id } })
  }
}
