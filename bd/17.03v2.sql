-- MySQL dump 10.13  Distrib 8.0.41, for Win64 (x86_64)
--
-- Host: localhost    Database: acompanhamento_discente
-- ------------------------------------------------------
-- Server version	8.0.41

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `alunos`
--

DROP TABLE IF EXISTS `alunos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `alunos` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nome` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `curso` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `turma` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `foto` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `ativo` tinyint(1) NOT NULL DEFAULT '1',
  `criado_em` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `atualizado_em` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `alunos`
--

LOCK TABLES `alunos` WRITE;
/*!40000 ALTER TABLE `alunos` DISABLE KEYS */;
INSERT INTO `alunos` VALUES (1,'João da Silva','Técnico em Informática','INFO 1',NULL,1,'2026-03-14 18:38:30','2026-03-14 18:38:30'),(2,'Maria Oliveira','Técnico em Informática','INFO 2',NULL,1,'2026-03-14 18:38:30','2026-03-14 18:38:30'),(3,'Pedro Santos','Agropecuária','AGRO 1',NULL,1,'2026-03-14 18:38:30','2026-03-14 18:38:30'),(4,'Carlos Eduardo Souza','Técnico em Informática','INFO 1',NULL,1,'2026-03-14 19:19:25','2026-03-14 19:19:25');
/*!40000 ALTER TABLE `alunos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `historico_registros`
--

DROP TABLE IF EXISTS `historico_registros`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `historico_registros` (
  `id` int NOT NULL AUTO_INCREMENT,
  `registro_id` int NOT NULL,
  `usuario_id` int NOT NULL,
  `versao` int NOT NULL,
  `titulo` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `descricao` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `periodo` enum('1','2') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` enum('ABERTO','CONCLUIDO') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `acao` enum('CRIACAO','EDICAO','EXCLUSAO') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `registrado_em` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `fk_historico_registro` (`registro_id`),
  KEY `fk_historico_usuario` (`usuario_id`),
  CONSTRAINT `fk_historico_registro` FOREIGN KEY (`registro_id`) REFERENCES `registros_acompanhamento` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_historico_usuario` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=18 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `historico_registros`
--

LOCK TABLES `historico_registros` WRITE;
/*!40000 ALTER TABLE `historico_registros` DISABLE KEYS */;
INSERT INTO `historico_registros` VALUES (1,2,1,1,'Novo acompanhamento','Registro criado para testar o histórico automático.','1','ABERTO','CRIACAO','2026-03-14 20:34:04'),(2,1,1,1,'Atualização do acompanhamento','O aluno apresentou melhora significativa após as intervenções pedagógicas.','1','CONCLUIDO','EDICAO','2026-03-14 20:42:21'),(3,3,1,1,'tertert','ertertert','1','ABERTO','CRIACAO','2026-03-14 21:08:09'),(4,4,1,1,'Multidisciplinar','ppppp','1','ABERTO','CRIACAO','2026-03-17 09:38:51'),(5,4,1,2,'Multidisciplinar','ppppp','1','CONCLUIDO','EDICAO','2026-03-17 10:47:32'),(6,3,1,2,'tertert','ertertert','1','CONCLUIDO','EDICAO','2026-03-17 10:47:33'),(7,2,1,2,'Novo acompanhamento','Registro criado para testar o histórico automático.','1','CONCLUIDO','EDICAO','2026-03-17 10:47:33'),(8,5,1,1,'Multidisciplinar','dfgdfgdfgd','1','ABERTO','CRIACAO','2026-03-17 11:03:33'),(9,5,1,2,'Multidisciplinar','dfgdfgdfgd','1','CONCLUIDO','EDICAO','2026-03-17 11:03:37'),(10,5,1,3,'Multidisciplinar','gfhfghfghfghfgh','1','ABERTO','EDICAO','2026-03-17 11:08:55'),(11,5,1,4,'Multidisciplinar','gfhfghfghfghfgh','1','CONCLUIDO','EDICAO','2026-03-17 11:08:58'),(12,5,1,5,'Multidisciplinar','k','1','ABERTO','EDICAO','2026-03-17 18:06:02'),(13,5,1,6,'Multidisciplinar','k','1','CONCLUIDO','EDICAO','2026-03-17 18:06:08'),(14,5,1,7,'Multidisciplinar','eeee','1','ABERTO','EDICAO','2026-03-17 19:49:51'),(15,5,4,8,'Multidisciplinar','eeee','1','CONCLUIDO','EDICAO','2026-03-17 20:05:42'),(16,5,5,9,'Multidisciplinar','fdfdgfdgsf','1','ABERTO','EDICAO','2026-03-17 20:06:10'),(17,5,5,10,'Multidisciplinar','fdfdgfdgsf','1','CONCLUIDO','EDICAO','2026-03-17 20:06:14');
/*!40000 ALTER TABLE `historico_registros` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `registros_acompanhamento`
--

DROP TABLE IF EXISTS `registros_acompanhamento`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `registros_acompanhamento` (
  `id` int NOT NULL AUTO_INCREMENT,
  `aluno_id` int NOT NULL,
  `usuario_id` int NOT NULL,
  `titulo` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `descricao` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `periodo` enum('1','2') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` enum('ABERTO','CONCLUIDO') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'ABERTO',
  `criado_em` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `atualizado_em` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `fk_registro_aluno` (`aluno_id`),
  KEY `fk_registro_usuario` (`usuario_id`),
  CONSTRAINT `fk_registro_aluno` FOREIGN KEY (`aluno_id`) REFERENCES `alunos` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_registro_usuario` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `registros_acompanhamento`
--

LOCK TABLES `registros_acompanhamento` WRITE;
/*!40000 ALTER TABLE `registros_acompanhamento` DISABLE KEYS */;
INSERT INTO `registros_acompanhamento` VALUES (1,1,1,'Atualização do acompanhamento','O aluno apresentou melhora significativa após as intervenções pedagógicas.','1','CONCLUIDO','2026-03-14 19:41:46','2026-03-14 20:42:21'),(2,1,1,'Novo acompanhamento','Registro criado para testar o histórico automático.','1','CONCLUIDO','2026-03-14 20:34:04','2026-03-17 10:47:33'),(3,1,1,'tertert','ertertert','1','CONCLUIDO','2026-03-14 21:08:09','2026-03-17 10:47:33'),(4,1,1,'Multidisciplinar','ppppp','1','CONCLUIDO','2026-03-17 09:38:51','2026-03-17 10:47:32'),(5,1,1,'Multidisciplinar','fdfdgfdgsf','1','CONCLUIDO','2026-03-17 11:03:33','2026-03-17 20:06:14');
/*!40000 ALTER TABLE `registros_acompanhamento` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `usuarios`
--

DROP TABLE IF EXISTS `usuarios`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `usuarios` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nome` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `senha` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `tipo` enum('DOCENTE','PEDAGOGICO','COORDENACAO') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `ativo` tinyint(1) NOT NULL DEFAULT '1',
  `criado_em` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `atualizado_em` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `usuarios`
--

LOCK TABLES `usuarios` WRITE;
/*!40000 ALTER TABLE `usuarios` DISABLE KEYS */;
INSERT INTO `usuarios` VALUES (1,'Administrador Inicial','admin@ifnmg.edu.br','123456','COORDENACAO',1,'2026-03-14 18:38:22','2026-03-14 18:38:22'),(2,'Docente Teste 1','docente1@ifnmg.edu.br','123456','DOCENTE',1,'2026-03-17 20:01:03','2026-03-17 20:01:03'),(3,'Docente Teste 2','docente2@ifnmg.edu.br','123456','DOCENTE',1,'2026-03-17 20:01:03','2026-03-17 20:01:03'),(4,'Pedagógico Teste','pedagogico@ifnmg.edu.br','123456','PEDAGOGICO',1,'2026-03-17 20:01:03','2026-03-17 20:01:03'),(5,'Coordenação Teste','coordenacao@ifnmg.edu.br','123456','COORDENACAO',1,'2026-03-17 20:01:03','2026-03-17 20:01:03');
/*!40000 ALTER TABLE `usuarios` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-03-17 20:38:08
