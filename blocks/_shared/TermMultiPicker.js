import { __ } from '@wordpress/i18n';
import { useSelect } from '@wordpress/data';
import { store as coreStore } from '@wordpress/core-data';
import { Button, SelectControl } from '@wordpress/components';
import { decodeEntities } from '@wordpress/html-entities';

/**
 * Pick several terms of one taxonomy, in a chosen order, for a block
 * attribute holding an array of term IDs. A dropdown of the terms not yet
 * chosen to add, then a list with move up / move down / remove. Sibling of
 * PostTypeMultiPicker, for taxonomies (which are few enough to list in full).
 *
 * @param {Object}   props
 * @param {string}   props.label    Field label.
 * @param {string}   props.taxonomy Taxonomy slug (e.g. 'person_role').
 * @param {number[]} props.value    Selected term IDs, in order.
 * @param {Function} props.onChange ( ids: number[] ) => void.
 * @param {string}   [props.help]   Optional help text.
 */
export default function TermMultiPicker( { label, taxonomy, value, onChange, help } ) {
	const ids = Array.isArray( value ) ? value : [];

	const terms = useSelect(
		( select ) => select( coreStore ).getEntityRecords( 'taxonomy', taxonomy, { per_page: 100, hide_empty: false, orderby: 'id', order: 'asc' } ) || [],
		[ taxonomy ]
	);

	const nameFor = ( id ) => {
		const term = terms.find( ( t ) => t.id === id );
		return term ? decodeEntities( term.name ) : `#${ id }`;
	};

	const available = terms.filter( ( term ) => ! ids.includes( term.id ) );

	const move = ( index, delta ) => {
		const next = [ ...ids ];
		const target = index + delta;
		if ( target < 0 || target >= next.length ) return;
		[ next[ index ], next[ target ] ] = [ next[ target ], next[ index ] ];
		onChange( next );
	};

	return (
		<div className="cb-istp2027-multi-picker">
			<SelectControl
				label={ label }
				help={ help }
				value={ 0 }
				options={ [
					{ label: __( 'Choose…', 'cb-istp2027' ), value: 0 },
					...available.map( ( term ) => ( { label: decodeEntities( term.name ), value: term.id } ) ),
				] }
				onChange={ ( id ) => {
					const termId = Number( id );
					if ( termId && ! ids.includes( termId ) ) onChange( [ ...ids, termId ] );
				} }
			/>
			{ ids.length > 0 && (
				<ol className="cb-istp2027-multi-picker__list">
					{ ids.map( ( id, index ) => (
						<li key={ id } className="cb-istp2027-multi-picker__item">
							<span className="cb-istp2027-multi-picker__title">{ nameFor( id ) }</span>
							<Button
								icon="arrow-up-alt2"
								label={ __( 'Move up', 'cb-istp2027' ) }
								disabled={ 0 === index }
								onClick={ () => move( index, -1 ) }
							/>
							<Button
								icon="arrow-down-alt2"
								label={ __( 'Move down', 'cb-istp2027' ) }
								disabled={ index === ids.length - 1 }
								onClick={ () => move( index, 1 ) }
							/>
							<Button
								icon="no-alt"
								label={ __( 'Remove', 'cb-istp2027' ) }
								isDestructive
								onClick={ () => onChange( ids.filter( ( other ) => other !== id ) ) }
							/>
						</li>
					) ) }
				</ol>
			) }
		</div>
	);
}
