package com.medical.service.repository;

import com.medical.service.model.Patient;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface PatientRepository extends JpaRepository<Patient, Long> {
    Optional<Patient> findByEmail(String email);
    List<Patient> findByNomContainingIgnoreCase(String nom);

    @Query("SELECT p FROM Patient p WHERE p.nom LIKE %:keyword% OR p.prenom LIKE %:keyword%")
    List<Patient> searchByNomOrPrenom(@Param("keyword") String keyword);

    boolean existsByEmail(String email);
    boolean existsByNumeroSecuriteSociale(String numeroSecuriteSociale);
}