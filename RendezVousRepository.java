package com.medical.service.repository;

import com.medical.service.model.RendezVous;
import com.medical.service.model.StatutRDV;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDateTime;
import java.util.List;

public interface RendezVousRepository extends JpaRepository<RendezVous, Long> {
    List<RendezVous> findByPatientId(Long patientId);
    List<RendezVous> findByMedecinId(Long medecinId);
    List<RendezVous> findByStatut(StatutRDV statut);

    @Query("SELECT r FROM RendezVous r WHERE r.medecin.id = :medecinId AND r.dateHeure BETWEEN :start AND :end")
    List<RendezVous> findByMedecinAndDateRange(@Param("medecinId") Long medecinId,
                                               @Param("start") LocalDateTime start,
                                               @Param("end") LocalDateTime end);

    @Query("SELECT r FROM RendezVous r WHERE r.dateHeure BETWEEN :start AND :end")
    List<RendezVous> findByDateRange(@Param("start") LocalDateTime start, @Param("end") LocalDateTime end);
}