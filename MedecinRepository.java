package com.medical.service.repository;

import com.medical.service.model.Medecin;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface MedecinRepository extends JpaRepository<Medecin, Long> {
    Optional<Medecin> findByEmail(String email);
    List<Medecin> findBySpecialite(String specialite);
    List<Medecin> findByNomContainingIgnoreCase(String nom);
    boolean existsByEmail(String email);
}